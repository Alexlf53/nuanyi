import { Inject, Injectable } from '@nestjs/common';
import {
  accessibilityTagOptions,
  JobStatus,
  enterpriseJobPostingStatusGroupOptions,
  enterpriseJobPostingStatusGroupStatuses,
  type EnterpriseJobPostingStatusGroup,
  type AccessibilityTag,
} from '@nuanyi/shared-kernel';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import { assertEnterpriseCompanyScope } from '../../../foundation/auth/data-scope-policy';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AddressCoordinateResolverService, createLocationGeocodingHttpException } from '../../../foundation/location/location-geocoding.provider';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';
import { SubmitJobPostingInput } from '../../../domain/jobs/job-posting.contracts';
import { JobPostingDomainError, JobPostingErrorCode } from '../../../domain/jobs/job-posting.errors';
import { mapJobPostingDomainError } from '../../job-posting-error.mapper';
import {
  EnterpriseJobPostingDto,
  EnterpriseJobBatchPublishRequestDto,
  EnterpriseJobBatchPublishResponseDto,
  EnterpriseJobPostingListQuery,
  EnterpriseJobPostingListResponseDto,
  SaveEnterpriseJobDraftRequestDto,
} from './job-posting.dto';
import { EnterpriseJobCatalogApplicationService } from '../job-catalog/job-catalog.application-service';
import { PrismaService } from '../../../foundation/database/prisma.service';

@Injectable()
export class EnterpriseJobPostingApplicationService {
  constructor(
    @Inject(JobPostingDomainService)
    private readonly domainService: JobPostingDomainService,
    @Inject(EnterpriseSessionService)
    private readonly enterpriseSessionService: EnterpriseSessionService,
    @Inject(AddressCoordinateResolverService)
    private readonly coordinateResolver: AddressCoordinateResolverService,
    @Inject(EnterpriseJobCatalogApplicationService)
    private readonly jobCatalogService: EnterpriseJobCatalogApplicationService,
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
  ) {}

  async saveDraft(
    requestContext: RequestContext,
    body: SaveEnterpriseJobDraftRequestDto,
  ): Promise<EnterpriseJobPostingDto> {
    try {
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const jobId = this.normalizeJobId(body.jobId);
      const current = jobId
        ? await this.loadOwnedJobForDraft(jobId, session)
        : null;
      const normalizedBody = await this.normalizeDraftBody(body, current);
      const { longitude, latitude } = await this.resolveDraftCoordinate(normalizedBody, current);
      const companyName = await this.requireCompanyName(session.companyId);

      const input = {
        ...normalizedBody,
        longitude,
        latitude,
        companyId: session.companyId,
        companyName,
        accountId: session.accountId ?? '',
        companyAuthStatus: 'approved',
      } as SubmitJobPostingInput;

      return this.domainService.usesPrismaRuntime()
        ? await this.domainService.saveDraftRuntime(input).catch((error) => mapJobPostingDomainError(error))
        : this.domainService.saveDraft(input);
    } catch (error) {
      if (error instanceof JobPostingDomainError) {
        mapJobPostingDomainError(error);
      }
      createLocationGeocodingHttpException(error);
    }
  }

  private async requireCompanyName(companyId: string): Promise<string> {
    if (!process.env.DATABASE_URL) {
      return companyId;
    }
    const onboarding = await this.prisma.companyOnboardingAuditTask.findFirst({
      where: { companyId },
      orderBy: { latestUpdatedAt: 'desc' },
      select: { companyName: true },
    });
    if (!onboarding?.companyName.trim()) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '企业认证资料不存在');
    }
    return onboarding.companyName.trim();
  }

  submit(jobId: string, requestContext: RequestContext): EnterpriseJobPostingDto | Promise<EnterpriseJobPostingDto> {
    try {
      const normalizedJobId = this.normalizeJobId(jobId, true);
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const scope = {
        companyId: session.companyId,
        accountId: session.accountId ?? '',
      };
      const assertScope = (job: EnterpriseJobPostingDto) => {
        assertEnterpriseCompanyScope(session, job);
        return job;
      };
      return this.domainService.usesPrismaRuntime()
        ? this.domainService.getByIdRuntime(normalizedJobId)
          .then(assertScope)
          .then(() => this.domainService.submitForAuditRuntime(normalizedJobId, scope))
          .catch((error) => mapJobPostingDomainError(error))
        : (() => {
          assertScope(this.domainService.getById(normalizedJobId));
          return this.domainService.submitForAudit(normalizedJobId, scope);
        })();
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  list(
    requestContext: RequestContext,
    query: EnterpriseJobPostingListQuery,
  ): EnterpriseJobPostingListResponseDto | Promise<EnterpriseJobPostingListResponseDto> {
    try {
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const page = this.normalizePositiveInteger(query.page, 1, 'page');
      const pageSize = this.normalizePositiveInteger(query.pageSize, 20, 'pageSize');
      const status = this.normalizeStatus(query.status);
      const statusGroup = this.normalizeStatusGroup(query.statusGroup);
      if (status && statusGroup) {
        throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '职位状态筛选不能同时指定状态组');
      }
      const keyword = this.normalizeKeyword(query.keyword);
      const toPage = (jobs: EnterpriseJobPostingDto[]) => {
        const baseItems = jobs.filter((job) => !keyword || job.title.toLocaleLowerCase().includes(keyword));
        const filtered = baseItems.filter((job) =>
          status
            ? job.status === status
            : !statusGroup || (enterpriseJobPostingStatusGroupStatuses[statusGroup] as readonly JobStatus[]).includes(job.status),
        );
        const start = (page - 1) * pageSize;

        return {
          items: filtered.slice(start, start + pageSize),
          pagination: toPageMeta(page, pageSize, filtered.length),
          statusCounts: this.countStatuses(baseItems),
        };
      };

      return this.domainService.usesPrismaRuntime()
        ? this.domainService.listByCompanyPageRuntime({ companyId: session.companyId, page, pageSize, status, statusGroup, keyword }).then((result) => result ? { items: result.items, pagination: toPageMeta(page, pageSize, result.total), statusCounts: result.statusCounts } : toPage(this.domainService.listByCompany(session.companyId))).catch((error) => mapJobPostingDomainError(error))
        : toPage(this.domainService.listByCompany(session.companyId));
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  get(jobId: string, requestContext: RequestContext): EnterpriseJobPostingDto | Promise<EnterpriseJobPostingDto> {
    try {
      const normalizedJobId = this.normalizeJobId(jobId, true);
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const assertScope = (job: EnterpriseJobPostingDto) => {
        assertEnterpriseCompanyScope(session, job);
        return job;
      };

      return this.domainService.usesPrismaRuntime()
        ? this.domainService.getByIdRuntime(normalizedJobId).then(assertScope).catch((error) => mapJobPostingDomainError(error))
        : assertScope(this.domainService.getById(normalizedJobId));
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  publish(jobId: string, requestContext: RequestContext): EnterpriseJobPostingDto | Promise<EnterpriseJobPostingDto> {
    try {
      const normalizedJobId = this.normalizeJobId(jobId, true);
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const scope = {
        companyId: session.companyId,
        accountId: session.accountId ?? '',
      };
      return this.domainService.usesPrismaRuntime()
        ? this.domainService.publishRuntime(normalizedJobId, scope).catch((error) => mapJobPostingDomainError(error))
        : this.domainService.publish(normalizedJobId, scope);
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  async batchPublish(
    body: EnterpriseJobBatchPublishRequestDto,
    requestContext: RequestContext,
  ): Promise<EnterpriseJobBatchPublishResponseDto> {
    try {
      const jobIds = this.normalizeBatchPublishJobIds(body.jobIds);
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const scope = {
        companyId: session.companyId,
        accountId: session.accountId,
      };
      const items: EnterpriseJobBatchPublishResponseDto['items'] = [];

      for (const jobId of jobIds) {
        try {
          if (this.domainService.usesPrismaRuntime()) {
            await this.domainService.publishRuntime(jobId, scope);
          } else {
            this.domainService.publish(jobId, scope);
          }
          items.push({ jobId, success: true });
        } catch (error) {
          if (!(error instanceof JobPostingDomainError)) {
            throw error;
          }
          items.push({
            jobId,
            success: false,
            error: error.code === JobPostingErrorCode.ScopeMismatch
              ? { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' }
              : { code: error.code, message: error.message },
          });
        }
      }

      return { items };
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  offline(jobId: string, requestContext: RequestContext): EnterpriseJobPostingDto | Promise<EnterpriseJobPostingDto> {
    try {
      const normalizedJobId = this.normalizeJobId(jobId, true);
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const scope = {
        companyId: session.companyId,
        accountId: session.accountId ?? '',
      };
      return this.domainService.usesPrismaRuntime()
        ? this.domainService.offlineRuntime(normalizedJobId, scope).catch((error) => mapJobPostingDomainError(error))
        : this.domainService.offline(normalizedJobId, scope);
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  delete(jobId: string, requestContext: RequestContext): void | Promise<void> {
    try {
      const normalizedJobId = this.normalizeJobId(jobId, true);
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const scope = {
        companyId: session.companyId,
        accountId: session.accountId ?? '',
      };
      return this.domainService.usesPrismaRuntime()
        ? this.domainService.deleteRuntime(normalizedJobId, scope).catch((error) => mapJobPostingDomainError(error))
        : this.domainService.delete(normalizedJobId, scope);
    } catch (error) {
      mapJobPostingDomainError(error);
    }
  }

  readonly statuses = JobStatus;

  private normalizeJobId(jobId: string, required: true): string;
  private normalizeJobId(jobId?: string, required?: false): string | undefined;
  private normalizeJobId(jobId?: string, required = false): string | undefined {
    const normalized = jobId?.trim();
    if (normalized) {
      return normalized;
    }

    if (!required) {
      return undefined;
    }

    throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '职位标识不能为空');
  }

  private normalizeStatus(status?: string): JobStatus | undefined {
    if (!status) {
      return undefined;
    }

    if (Object.values(JobStatus).includes(status as JobStatus)) {
      return status as JobStatus;
    }

    throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '职位状态无效');
  }

  private normalizeStatusGroup(statusGroup?: string): EnterpriseJobPostingStatusGroup | undefined {
    if (!statusGroup) return undefined;
    if (enterpriseJobPostingStatusGroupOptions.includes(statusGroup as EnterpriseJobPostingStatusGroup)) {
      return statusGroup as EnterpriseJobPostingStatusGroup;
    }
    throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '职位状态组无效');
  }

  private normalizeKeyword(keyword?: string): string | undefined {
    if (keyword === undefined) return undefined;
    const normalized = keyword.trim();
    if (!normalized || normalized.length > 100) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '职位关键词不合法');
    }
    return normalized.toLocaleLowerCase();
  }

  private countStatuses(jobs: EnterpriseJobPostingDto[]): Record<JobStatus, number> {
    const counts: Record<JobStatus, number> = {
      [JobStatus.Draft]: 0,
      [JobStatus.PendingAudit]: 0,
      [JobStatus.AuditRejected]: 0,
      [JobStatus.Approved]: 0,
      [JobStatus.Published]: 0,
      [JobStatus.Offline]: 0,
    };
    for (const job of jobs) counts[job.status] += 1;
    return counts;
  }

  private normalizeBatchPublishJobIds(jobIds: string[]): string[] {
    if (!Array.isArray(jobIds) || jobIds.length === 0) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '批量上架职位不能为空');
    }

    const normalized = jobIds.map((jobId) => this.normalizeJobId(jobId, true));
    if (new Set(normalized).size !== normalized.length) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '批量上架职位不能重复');
    }
    return normalized;
  }

  private normalizePositiveInteger(value: string | undefined, fallback: number, field: 'page' | 'pageSize'): number {
    if (value === undefined) {
      return fallback;
    }

    const parsed = Number(value);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }

    throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, `职位分页参数 ${field} 不合法`);
  }

  private async normalizeDraftBody(
    body: SaveEnterpriseJobDraftRequestDto,
    current: EnterpriseJobPostingDto | null,
  ): Promise<Omit<
    SubmitJobPostingInput,
    'companyId' | 'companyName' | 'accountId' | 'companyAuthStatus'
  >> {
    const raw = body;
    const address = raw.address ?? raw.workAddress ?? '';
    const jobCatalogLeafId = raw.jobCatalogLeafId?.trim() || current?.jobCatalogLeafId;
    if (!jobCatalogLeafId && !current) {
      throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '请选择三级职位名称');
    }
    const jobCatalogLeaf = jobCatalogLeafId
      ? await this.jobCatalogService.requireLeaf(jobCatalogLeafId)
      : null;
    const isLegacyNegotiable =
      raw.salaryMode === undefined &&
      (raw.salaryNegotiable === true || raw.salaryText?.trim() === '面议');
    const base = {
      jobId: this.normalizeJobId(raw.jobId) ?? undefined,
      title: jobCatalogLeaf?.name ?? this.normalizeRequiredText(raw.title, '职位标题必填'),
      jobCatalogLeafId: jobCatalogLeaf?.id,
      standardJobCode: jobCatalogLeaf ? undefined : raw.standardJobCode?.trim() || undefined,
      standardJobName: jobCatalogLeaf ? undefined : raw.standardJobName?.trim() || undefined,
      headcount: this.normalizePositiveIntegerValue(raw.headcount, 1, '招聘人数必须为正整数'),
      experienceRequirement: raw.experienceRequirement ?? '',
      educationRequirement: raw.educationRequirement ?? '',
      disabilityType: this.normalizeOptionalText(raw.disabilityType),
      disabilityLevel: this.normalizeOptionalText(raw.disabilityLevel),
      tags: raw.tags ?? [],
      accessibilityTags: this.normalizeAccessibilityTags(raw.accessibilityTags),
      description: this.normalizeRequiredText(raw.description, '职位详情必填'),
      workTime: raw.workTime,
      benefits: raw.benefits ?? [],
      province: this.normalizeRequiredText(raw.province, '工作省份必填'),
      city: this.normalizeRequiredText(raw.city, '工作城市必填'),
      district: raw.district?.trim() || undefined,
      address: this.normalizeRequiredText(address, '工作地址必填'),
      latitude: this.normalizeNumberOrDefault(raw.latitude, 0),
      longitude: this.normalizeNumberOrDefault(raw.longitude, 0),
    };

    if (isLegacyNegotiable) {
      return {
        ...base,
        salaryMode: 'negotiable',
        salaryRange: null,
        salaryMin: null,
        salaryMax: null,
        salaryMonths: null,
      };
    }

    if (raw.salaryMode === 'negotiable') {
      return {
        ...base,
        salaryMode: 'negotiable',
        salaryRange: raw.salaryRange ?? null,
        salaryMin: raw.salaryMin ?? null,
        salaryMax: raw.salaryMax ?? null,
        salaryMonths: raw.salaryMonths ?? null,
      };
    }

    if (raw.salaryRange) {
      return {
        ...base,
        salaryMode: 'range',
        salaryRange: {
          min: this.numberOrNaN(raw.salaryRange.min),
          max: this.numberOrNaN(raw.salaryRange.max),
          months: this.numberOrNaN(raw.salaryRange.months),
        },
        salaryMin: this.numberOrNaN(raw.salaryRange.min),
        salaryMax: this.numberOrNaN(raw.salaryRange.max),
        salaryMonths: this.numberOrNaN(raw.salaryRange.months),
      };
    }

    return {
      ...base,
      salaryMode: 'range',
      salaryMin: this.numberOrNaN(raw.salaryMin),
      salaryMax: this.numberOrNaN(raw.salaryMax),
      salaryMonths: raw.salaryMonths ?? undefined,
    };
  }

  private normalizeRequiredText(value: unknown, message: string): string {
    const text = typeof value === 'string' ? value.trim() : '';
    if (text) {
      return text;
    }

    throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, message);
  }

  private normalizeOptionalText(value: unknown): string | undefined {
    const text = typeof value === 'string' ? value.trim() : '';
    return text || undefined;
  }

  private normalizePositiveIntegerValue(value: unknown, fallback: number, message: string): number {
    if (value === undefined || value === null) {
      return fallback;
    }

    const parsed = typeof value === 'number' ? value : Number(value);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }

    throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, message);
  }

  private normalizeNumberOrDefault(value: unknown, fallback: number): number {
    return typeof value === 'number' && !Number.isNaN(value) ? value : fallback;
  }

  private numberOrNaN(value: unknown): number {
    return typeof value === 'number' ? value : Number.NaN;
  }

  private normalizeAccessibilityTags(value: unknown): AccessibilityTag[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value.filter((tag): tag is AccessibilityTag =>
      accessibilityTagOptions.includes(tag as AccessibilityTag),
    );
  }

  private async loadOwnedJobForDraft(
    jobId: string,
    session: ReturnType<EnterpriseSessionService['fromRequestContext']>,
  ): Promise<EnterpriseJobPostingDto> {
    const job = this.domainService.usesPrismaRuntime()
      ? await this.domainService.getByIdRuntime(jobId)
      : this.domainService.getById(jobId);
    assertEnterpriseCompanyScope(session, job);
    return job;
  }

  private async resolveDraftCoordinate(
    input: Awaited<ReturnType<EnterpriseJobPostingApplicationService['normalizeDraftBody']>>,
    current: EnterpriseJobPostingDto | null,
  ): Promise<{ longitude: number; latitude: number }> {
    const lookupAddress = buildLookupAddress(input.province, input.city, input.district, input.address);
    const currentLookupAddress = current
      ? buildLookupAddress(current.province, current.city, current.district, current.address)
      : null;
    if (current && currentLookupAddress === lookupAddress) {
      return { longitude: current.longitude, latitude: current.latitude };
    }
    if (this.coordinateResolver.isConfigured()) {
      const resolved = await this.coordinateResolver.geocode(
        input.address,
        lookupAddress,
        resolveGeocodingCity(input.province, input.city),
      );
      return { longitude: resolved.longitude, latitude: resolved.latitude };
    }
    return fromDraftCoordinateInput(input.longitude, input.latitude);
  }

}

function buildLookupAddress(province: string, city: string, district: string | undefined, address: string): string {
  return [province.trim(), city.trim(), district?.trim(), address.trim()].filter(Boolean).join('');
}

function resolveGeocodingCity(province: string, city: string): string {
  return city === '市辖区' && ['北京市', '天津市', '上海市', '重庆市'].includes(province)
    ? province
    : city;
}

function fromDraftCoordinateInput(longitude: number, latitude: number): { longitude: number; latitude: number } {
  if (Number.isNaN(longitude) || longitude === 0) {
    throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '工作地点经度无效');
  }
  if (Number.isNaN(latitude) || latitude === 0) {
    throw new JobPostingDomainError(JobPostingErrorCode.InvalidSubmission, '工作地点纬度无效');
  }
  return { longitude, latitude };
}
