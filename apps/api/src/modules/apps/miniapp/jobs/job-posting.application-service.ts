import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  JobStatus,
  publicJobSortOptions,
  PublicJobSearchQueryDto,
  resumeEducationOptions,
  resumeWorkYearsOptions,
} from '@nuanyi/shared-kernel';
import { PageResponseDto, toPageMeta } from '../../../../common/dto/pagination.dto';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';
import { JobPostingRecord } from '../../../domain/jobs/job-posting.contracts';
import { mapJobPostingDomainError } from '../../job-posting-error.mapper';
import { MiniappJobPostingDto, MiniappJobPostingQueryDto } from './job-posting.dto';

@Injectable()
export class MiniappJobPostingApplicationService {
  constructor(
    @Inject(JobPostingDomainService)
    private readonly domainService: JobPostingDomainService,
  ) {}

  async list(query: MiniappJobPostingQueryDto): Promise<PageResponseDto<MiniappJobPostingDto>> {
    const input = this.toPublicSearchQuery(query);

    try {
      return this.toPageResponse(await this.readPublishedJobs(input), input);
    } catch (error) {
      return mapJobPostingDomainError(error);
    }
  }

  async get(jobId: string): Promise<MiniappJobPostingDto> {
    try {
      const job = await this.domainService.getPublishedJob(jobId);

      return this.toPublicDto(job);
    } catch (error) {
      return mapJobPostingDomainError(error);
    }
  }

  private toPublicSearchQuery(query: MiniappJobPostingQueryDto): PublicJobSearchQueryDto {
    const page = this.toPositiveInt(query.page, 1, 'page');
    const pageSize = this.toPositiveInt(query.pageSize, 20, 'pageSize', 100);
    this.normalizeExperienceRequirement(query.experienceRequirement);
    this.normalizeEducationRequirement(query.educationRequirement);

    return {
      page,
      pageSize,
      sort: this.normalizeSort(query.sort),
      ...(query.keyword?.trim() ? { keyword: query.keyword.trim() } : {}),
      ...(query.city?.trim() ? { city: query.city.trim() } : {}),
      ...(query.experienceRequirement?.trim()
        ? { experienceRequirement: query.experienceRequirement.trim() }
        : {}),
      ...(query.educationRequirement?.trim()
        ? { educationRequirement: query.educationRequirement.trim() }
        : {}),
    };
  }

  private readPublishedJobs(input: PublicJobSearchQueryDto) {
    return this.domainService.listPublishedPage(input);
  }

  private toPageResponse(
    result: { items: JobPostingRecord[]; total: number },
    input: Pick<PublicJobSearchQueryDto, 'page' | 'pageSize'>,
  ): PageResponseDto<MiniappJobPostingDto> {
    return {
      items: result.items.map((job) => this.toPublicDto(job)),
      pagination: toPageMeta(input.page, input.pageSize, result.total),
    };
  }

  private toPublicDto(job: JobPostingRecord): MiniappJobPostingDto {
    return {
      jobId: job.jobId,
      title: job.title,
      standardJobName: job.standardJobName,
      companyId: job.companyId,
      companyName: job.companyName,
      salaryMode: job.salaryMode,
      salaryRange: job.salaryRange,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      salaryMonths: job.salaryMonths,
      headcount: job.headcount,
      experienceRequirement: job.experienceRequirement,
      educationRequirement: job.educationRequirement,
      tags: job.tags ?? [],
      accessibilityTags: job.accessibilityTags ?? [],
      benefits: job.benefits ?? [],
      description: job.description,
      workTime: job.workTime ?? null,
      companyDescription: null,
      province: job.province,
      city: job.city,
      district: job.district,
      address: job.address,
      latitude: job.latitude,
      longitude: job.longitude,
      coordinateSystem: job.coordinateSystem,
      status: JobStatus.Published,
      publishedAt: job.publishedAt!,
      updatedAt: job.updatedAt,
    };
  }

  private toPositiveInt(
    value: string | undefined,
    fallback: number,
    field: 'page' | 'pageSize' = 'page',
    max?: number,
  ): number {
    if (value === undefined) {
      return fallback;
    }

    const parsed = Number(value);
    if (Number.isInteger(parsed) && parsed > 0 && (!max || parsed <= max)) {
      return parsed;
    }

    throw new BadRequestException(`公开职位分页参数 ${field} 不合法`);
  }

  private normalizeExperienceRequirement(value?: string): void {
    if (!value?.trim()) {
      return;
    }

    if (resumeWorkYearsOptions.includes(value.trim() as typeof resumeWorkYearsOptions[number])) {
      return;
    }

    throw new BadRequestException('公开职位经验要求无效');
  }

  private normalizeEducationRequirement(value?: string): void {
    if (!value?.trim()) {
      return;
    }

    if (resumeEducationOptions.includes(value.trim() as typeof resumeEducationOptions[number])) {
      return;
    }

    throw new BadRequestException('公开职位学历要求无效');
  }

  private normalizeSort(value?: string): PublicJobSearchQueryDto['sort'] {
    if (!value?.trim()) {
      return 'latest';
    }

    if (publicJobSortOptions.includes(value.trim() as (typeof publicJobSortOptions)[number])) {
      return value.trim() as PublicJobSearchQueryDto['sort'];
    }

    throw new BadRequestException('公开职位排序方式无效');
  }
}
