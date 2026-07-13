import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus, resumeEducationOptions, resumeWorkYearsOptions } from '@nuanyi/shared-kernel';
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

  list(query: MiniappJobPostingQueryDto): PageResponseDto<MiniappJobPostingDto> | Promise<PageResponseDto<MiniappJobPostingDto>> {
    const page = this.toPositiveInt(query.page, 1, 'page');
    const pageSize = this.toPositiveInt(query.pageSize, 20, 'pageSize');
    this.normalizeExperienceRequirement(query.experienceRequirement);
    this.normalizeEducationRequirement(query.educationRequirement);
    const toPage = (jobs: JobPostingRecord[]) => {
      const items = jobs
        .filter((job) => this.matchesQuery(job, query))
        .map((job) => this.toPublicDto(job));
      const start = (page - 1) * pageSize;

      return {
        items: items.slice(start, start + pageSize),
        pagination: toPageMeta(page, pageSize, items.length),
      };
    };

    return this.domainService.usesPrismaRuntime()
      ? this.domainService.listPublishedPageRuntime({ page, pageSize, keyword: query.keyword?.trim(), city: query.city?.trim(), experienceRequirement: query.experienceRequirement?.trim(), educationRequirement: query.educationRequirement?.trim() }).then((result) => result ? { items: result.items.map((job) => this.toPublicDto(job)), pagination: toPageMeta(page, pageSize, result.total) } : toPage(this.domainService.listPublished())).catch((error) => mapJobPostingDomainError(error))
      : toPage(this.domainService.listPublished());
  }

  get(jobId: string): MiniappJobPostingDto | Promise<MiniappJobPostingDto> {
    try {
      const toVisibleDto = (job: JobPostingRecord) => {
        if (![JobStatus.Approved, JobStatus.Published].includes(job.status)) {
          throw new NotFoundException('职位不存在');
        }

        return this.toPublicDto(job);
      };

      return this.domainService.usesPrismaRuntime()
        ? this.domainService.getByIdRuntime(jobId).then(toVisibleDto).catch((error) => mapJobPostingDomainError(error))
        : toVisibleDto(this.domainService.getById(jobId));
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  private matchesQuery(job: JobPostingRecord, query: MiniappJobPostingQueryDto): boolean {
    const keyword = query.keyword?.trim();

    return (
      (!keyword || job.title.includes(keyword) || job.companyName.includes(keyword)) &&
      (!query.city?.trim() || job.city === query.city.trim()) &&
      (!query.experienceRequirement?.trim() ||
        job.experienceRequirement === query.experienceRequirement.trim()) &&
      (!query.educationRequirement?.trim() ||
        job.educationRequirement === query.educationRequirement.trim())
    );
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
      status: JobStatus.Published,
      publishedAt: job.publishedAt ?? job.reviewedAt,
      updatedAt: job.updatedAt,
    };
  }

  private toPositiveInt(value: string | undefined, fallback: number, field: 'page' | 'pageSize' = 'page'): number {
    if (value === undefined) {
      return fallback;
    }

    const parsed = Number(value);
    if (Number.isInteger(parsed) && parsed > 0) {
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
}
