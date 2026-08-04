import { BadRequestException, ConflictException, Inject, Injectable } from '@nestjs/common';
import {
  DEFAULT_COORDINATE_SYSTEM,
  companySizeOptions,
  JobStatus,
  publicJobSortOptions,
  PublicJobSearchQueryDto,
  publicJobCompanyNatureOptions,
  publicJobDisabilityLevelOptions,
  publicJobDisabilityTypeOptions,
  publicJobSalaryRangeOptions,
  resumeEducationOptions,
  resumeWorkYearsOptions,
} from '@nuanyi/shared-kernel';
import { PageResponseDto, toPageMeta } from '../../../../common/dto/pagination.dto';
import { createAuthHttpException } from '../../../foundation/auth/auth-error-response';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { MiniappJobRecommendationProfileDomainService } from '../../../domain/applications/miniapp-job-recommendation-profile.domain-service';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';
import { JobPostingRecord, PublishedJobPageInput, PublicJobViewerLocation } from '../../../domain/jobs/job-posting.contracts';
import { calculatePublicJobDistanceMeters, formatPublicJobDistance } from '../../../domain/jobs/public-job-distance';
import { scorePublicJobRecommendation } from '../../../domain/jobs/public-job-recommendation';
import { mapJobPostingDomainError } from '../../job-posting-error.mapper';
import { MiniappJobPostingDto, MiniappJobPostingQueryDto } from './job-posting.dto';
import { MiniappCompanyPublicSummaryApplicationService, type PublicCompanySummary } from '../company-detail/company-public-summary.application-service';

type PublicJobDtoContext = Pick<PublishedJobPageInput, 'viewerLocation' | 'recommendationProfile'> & {
  sort?: PublicJobSearchQueryDto['sort'];
};

@Injectable()
export class MiniappJobPostingApplicationService {
  constructor(
    @Inject(JobPostingDomainService)
    private readonly domainService: JobPostingDomainService,
    @Inject(ResumeLeadDomainService)
    private readonly resumeLeadDomainService: ResumeLeadDomainService,
    @Inject(MiniappJobRecommendationProfileDomainService)
    private readonly recommendationProfileDomainService: MiniappJobRecommendationProfileDomainService,
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService,
    @Inject(MiniappCompanyPublicSummaryApplicationService)
    private readonly companySummaryService: MiniappCompanyPublicSummaryApplicationService,
  ) {}

  async list(
    query: MiniappJobPostingQueryDto,
    requestContext?: RequestContext,
  ): Promise<PageResponseDto<MiniappJobPostingDto>> {
    const input = this.toPublicSearchQuery(query);
    const searchInput = input.sort === 'nearby'
      ? await this.toNearbySearchQuery(input, requestContext)
      : input.sort === 'recommended'
        ? await this.toRecommendedSearchQuery(input, requestContext)
        : await this.toOptionalLocationSearchQuery(input, requestContext);

    try {
      return this.toPageResponse(await this.readPublishedJobs(searchInput), searchInput);
    } catch (error) {
      return mapJobPostingDomainError(error);
    }
  }

  async get(jobId: string, requestContext?: RequestContext): Promise<MiniappJobPostingDto> {
    try {
      const job = await this.domainService.getPublishedJob(jobId);

      const company = await this.getCompanySummary(job.companyId);
      return this.toPublicDto(job, { viewerLocation: await this.toDetailViewerLocation(requestContext) }, company);
    } catch (error) {
      return mapJobPostingDomainError(error);
    }
  }

  private toPublicSearchQuery(query: MiniappJobPostingQueryDto): PublicJobSearchQueryDto {
    const page = this.toPositiveInt(query.page, 1, 'page');
    const pageSize = this.toPositiveInt(query.pageSize, 20, 'pageSize', 100);
    this.normalizeExperienceRequirement(query.experienceRequirement);
    this.normalizeEducationRequirement(query.educationRequirement);
    this.normalizeSalaryRange(query.salaryRange);
    this.normalizeCompanyNature(query.companyNature);
    this.normalizeCompanySize(query.companySize);
    this.normalizeDisabilityType(query.disabilityType);
    this.normalizeDisabilityLevel(query.disabilityLevel);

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
      ...(query.salaryRange?.trim()
        ? { salaryRange: query.salaryRange.trim() as PublicJobSearchQueryDto['salaryRange'] }
        : {}),
      ...(query.companyNature?.trim()
        ? { companyNature: query.companyNature.trim() as PublicJobSearchQueryDto['companyNature'] }
        : {}),
      ...(query.companySize?.trim()
        ? { companySize: query.companySize.trim() as PublicJobSearchQueryDto['companySize'] }
        : {}),
      ...(query.disabilityType?.trim()
        ? { disabilityType: query.disabilityType.trim() as PublicJobSearchQueryDto['disabilityType'] }
        : {}),
      ...(query.disabilityLevel?.trim()
        ? { disabilityLevel: query.disabilityLevel.trim() as PublicJobSearchQueryDto['disabilityLevel'] }
        : {}),
    };
  }

  private readPublishedJobs(input: PublishedJobPageInput) {
    return this.domainService.listPublishedPage(input);
  }

  private async toPageResponse(
    result: { items: JobPostingRecord[]; total: number },
    input: PublishedJobPageInput,
  ): Promise<PageResponseDto<MiniappJobPostingDto>> {
    const companies = await this.getCompanySummaries(result.items.map((job) => job.companyId));
    return {
      items: result.items.map((job) => this.toPublicDto(job, input, companies.get(job.companyId))),
      pagination: toPageMeta(input.page, input.pageSize, result.total),
    };
  }

  private toPublicDto(job: JobPostingRecord, input?: PublicJobDtoContext, company?: PublicCompanySummary): MiniappJobPostingDto {
    const distanceText = input?.viewerLocation && isValidBd09Coordinate(job.longitude, job.latitude, job.coordinateSystem)
      ? formatPublicJobDistance(calculatePublicJobDistanceMeters(input.viewerLocation, job))
      : undefined;

    return {
      jobId: job.jobId,
      title: job.title,
      standardJobName: job.standardJobName,
      companyId: job.companyId,
      companyName: company?.companyName ?? job.companyName,
      companyCertified: company?.companyCertified ?? false,
      ...(company?.companyLogoUrl ? { companyLogoUrl: company.companyLogoUrl } : {}),
      ...(company?.logoReadUrl ? { logoReadUrl: company.logoReadUrl } : {}),
      ...(company?.logoThumbnail128Url ? { logoThumbnail128Url: company.logoThumbnail128Url } : {}),
      ...(company?.logoThumbnail256Url ? { logoThumbnail256Url: company.logoThumbnail256Url } : {}),
      ...(company?.companyScale ? { companyScale: company.companyScale } : {}),
      ...(company?.companyIndustry ? { companyIndustry: company.companyIndustry } : {}),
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
      ...(distanceText ? { distanceText } : {}),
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
      ...(input?.sort === 'recommended' ? {
        recommendationRelevance: scorePublicJobRecommendation(job, input.recommendationProfile).relevance,
        recommendationReasons: scorePublicJobRecommendation(job, input.recommendationProfile).reasons,
      } : {}),
    };
  }

  private async getCompanySummary(companyId: string) {
    return (await this.getCompanySummaries([companyId])).get(companyId);
  }

  private async getCompanySummaries(companyIds: string[]) {
    return this.companySummaryService.listByCompanyIds(companyIds);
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

  private async toNearbySearchQuery(
    input: PublicJobSearchQueryDto,
    requestContext?: RequestContext,
  ): Promise<PublishedJobPageInput> {
    if (!requestContext) {
      throw createAuthHttpException(401, 'AUTH_MINIAPP_SESSION_REQUIRED', '小程序登录状态必填');
    }
    const session = this.miniappSessionService.fromRequestContext(requestContext);
    const [currentAddress, recommendationProfile] = await Promise.all([
      this.resumeLeadDomainService.getCurrentAddress({ userId: session.userId }),
      this.recommendationProfileDomainService.getCurrent({ userId: session.userId }),
    ]);
    if (!currentAddress?.address) {
      throw nearbyAddressRequiredException();
    }
    if (!isValidBd09Coordinate(currentAddress.longitude, currentAddress.latitude, currentAddress.coordinateSystem)) {
      throw nearbyAddressInvalidException();
    }
    return {
      ...input,
      currentExpectationTitle: recommendationProfile?.expectedJobTitle,
      viewerLocation: {
        longitude: currentAddress.longitude,
        latitude: currentAddress.latitude,
        coordinateSystem: DEFAULT_COORDINATE_SYSTEM,
      },
    };
  }

  private async toDetailViewerLocation(requestContext?: RequestContext): Promise<PublicJobViewerLocation | undefined> {
    if (!requestContext) {
      return undefined;
    }

    const session = this.miniappSessionService.fromRequestContext(requestContext);
    const currentAddress = await this.resumeLeadDomainService.getCurrentAddress({ userId: session.userId });
    if (!currentAddress?.address || !isValidBd09Coordinate(currentAddress.longitude, currentAddress.latitude, currentAddress.coordinateSystem)) {
      return undefined;
    }

    return {
      longitude: currentAddress.longitude,
      latitude: currentAddress.latitude,
      coordinateSystem: DEFAULT_COORDINATE_SYSTEM,
    };
  }

  private async toRecommendedSearchQuery(
    input: PublicJobSearchQueryDto,
    requestContext?: RequestContext,
  ): Promise<PublishedJobPageInput> {
    if (!requestContext) {
      throw createAuthHttpException(401, 'AUTH_MINIAPP_SESSION_REQUIRED', '小程序登录状态必填');
    }
    const session = this.miniappSessionService.fromRequestContext(requestContext);
    const recommendationProfile = await this.recommendationProfileDomainService.getCurrent({ userId: session.userId });
    return {
      ...input,
      currentExpectationTitle: recommendationProfile?.expectedJobTitle,
      recommendationProfile,
      viewerLocation: await this.toDetailViewerLocation(requestContext),
    };
  }

  private async toOptionalLocationSearchQuery(
    input: PublicJobSearchQueryDto,
    requestContext?: RequestContext,
  ): Promise<PublishedJobPageInput> {
    if (!requestContext) {
      return input;
    }

    const session = this.miniappSessionService.fromRequestContext(requestContext);
    const [recommendationProfile, viewerLocation] = await Promise.all([
      this.recommendationProfileDomainService.getCurrent({ userId: session.userId }),
      this.toDetailViewerLocation(requestContext),
    ]);
    return {
      ...input,
      currentExpectationTitle: recommendationProfile?.expectedJobTitle,
      viewerLocation,
    };
  }

  private normalizeSalaryRange(value?: string): void {
    if (!value?.trim()) return;
    if (publicJobSalaryRangeOptions.includes(value.trim() as typeof publicJobSalaryRangeOptions[number])) return;
    throw new BadRequestException('公开职位薪资范围无效');
  }

  private normalizeCompanyNature(value?: string): void {
    if (!value?.trim()) return;
    if (publicJobCompanyNatureOptions.includes(value.trim() as typeof publicJobCompanyNatureOptions[number])) return;
    throw new BadRequestException('公开职位企业性质无效');
  }

  private normalizeCompanySize(value?: string): void {
    if (!value?.trim()) return;
    if (companySizeOptions.includes(value.trim() as typeof companySizeOptions[number])) return;
    throw new BadRequestException('公开职位公司规模无效');
  }

  private normalizeDisabilityLevel(value?: string): void {
    if (!value?.trim()) return;
    if (publicJobDisabilityLevelOptions.includes(value.trim() as typeof publicJobDisabilityLevelOptions[number])) return;
    throw new BadRequestException('公开职位残障等级无效');
  }

  private normalizeDisabilityType(value?: string): void {
    if (!value?.trim()) return;
    if (publicJobDisabilityTypeOptions.includes(value.trim() as typeof publicJobDisabilityTypeOptions[number])) return;
    throw new BadRequestException('公开职位残障类别无效');
  }
}

function nearbyAddressRequiredException(): ConflictException {
  return new ConflictException({
    success: false,
    error: {
      code: 'PUBLIC_JOB_NEARBY_ADDRESS_REQUIRED',
      message: '请先保存当前住址后再使用附近排序',
    },
  });
}

function isValidBd09Coordinate(
  longitude: number,
  latitude: number,
  coordinateSystem: string | undefined,
): boolean {
  return coordinateSystem === DEFAULT_COORDINATE_SYSTEM &&
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90;
}

function nearbyAddressInvalidException(): ConflictException {
  return new ConflictException({
    success: false,
    error: {
      code: 'PUBLIC_JOB_NEARBY_ADDRESS_INVALID',
      message: '当前住址坐标无效，暂不能使用附近排序',
    },
  });
}
