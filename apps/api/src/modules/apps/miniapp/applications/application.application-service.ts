import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import {
  ApplicationStatus,
  DeliveryLeadStatus,
  MiniappRecordDateQueryDto,
} from '@nuanyi/shared-kernel';
import { parseMiniappRecordDateRange } from '../record-date-filter';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';
import {
  JobPostingDomainError,
  JobPostingErrorCode,
} from '../../../domain/jobs/job-posting.errors';
import { ApplicationInterviewRecord } from '../../../domain/applications/resume-lead.contracts';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import { assertMiniappSelfScope } from '../../../foundation/auth/data-scope-policy';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import {
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationCancelRequestDto,
  MiniappApplicationRecordDetailDto,
  MiniappApplicationRecordListItemDto,
  MiniappApplicationPrecheckRequestDto,
  MiniappApplicationPrecheckResultDto,
} from './application.dto';
import { mapMiniappApplicationError } from './application-error.mapper';
import {
  toMiniappApplicationDetail,
  toMiniappApplicationListItem,
} from '../../resume-lead.mapper';
import { MiniappCompanyPublicSummaryApplicationService, type PublicCompanySummary } from '../company-detail/company-public-summary.application-service';

@Injectable()
export class MiniappApplicationApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(JobPostingDomainService)
    private readonly jobDomainService: JobPostingDomainService,
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService,
    @Optional()
    @Inject(MiniappCompanyPublicSummaryApplicationService)
    private readonly companySummaryService?: MiniappCompanyPublicSummaryApplicationService,
  ) {}

  async precheck(
    scope: { userId: string | undefined },
    body: MiniappApplicationPrecheckRequestDto,
  ): Promise<MiniappApplicationPrecheckResultDto> {
    const jobId = this.normalizeJobId(body.jobId);
    const result = await this.domainService.precheckMiniappApplicationRuntime(
      scope,
      body,
      (publishedJobId) => this.readPublishedJob(publishedJobId),
      (userId) =>
        this.domainService.getRuntimeCandidateApplicationEligibility(userId),
      (userId, publishedJobId) =>
        this.domainService.findRuntimeCandidateApplication(
          userId,
          publishedJobId,
        ),
    );

    return {
      canApply: result.canApply,
      jobId,
      jobTitle: result.job?.title,
      companyId: result.job?.companyId,
      companyName: result.job?.companyName,
      resumeId: result.resume.resumeId,
      resumeCompletion: {
        score: result.resume.completenessScore,
        missingItems: result.resume.missingRequiredFields,
      },
      blockReasons: result.blockReasons,
      existingApplicationId: result.existingApplication?.applicationId,
    };
  }

  create(
    scope: { userId: string | undefined },
    body: MiniappApplicationCreateRequestDto,
  ): Promise<MiniappApplicationCreateResultDto> {
    return this.createWrite(scope, body);
  }

  list(
    scope: { userId: string | undefined },
    query: MiniappRecordDateQueryDto,
  ): Promise<PageResponseDto<MiniappApplicationRecordListItemDto>> {
    return this.listRead(scope, query);
  }

  async listRead(
    scope: { userId: string | undefined },
    query: MiniappRecordDateQueryDto,
  ): Promise<PageResponseDto<MiniappApplicationRecordListItemDto>> {
    try {
      const userId = this.requireUserId(scope.userId);
      const page = this.normalizePositiveInteger(
        query.page === undefined ? undefined : String(query.page),
        1,
      );
      const pageSize = this.normalizePositiveInteger(
        query.pageSize === undefined ? undefined : String(query.pageSize),
        20,
      );
      const applications =
        await this.domainService.listCandidateApplicationsReadPage(
          { userId },
          { page, pageSize },
          parseMiniappRecordDateRange(query),
        );
      const latestInterviews =
        await this.getLatestInterviewsByApplicationId(userId);

      const companies = await this.getCompanySummaries(applications.items.map((application) => application.companyId));
      return {
        items: applications.items.map((application) => {
          assertMiniappSelfScope({ userId }, application);
          return this.withCompanySummary(toMiniappApplicationListItem(
            this.attachLatestInterview(application, latestInterviews),
          ), companies.get(application.companyId));
        }),
        pagination: applications.pagination,
      };
    } catch (error) {
      mapMiniappApplicationReadError(error);
    }
  }

  async cancel(
    scope: { userId: string | undefined },
    applicationId: string,
    body: MiniappApplicationCancelRequestDto,
  ): Promise<MiniappApplicationRecordDetailDto> {
    try {
      const userId = this.requireUserId(scope.userId);
      const application = await this.domainService.cancelCandidateApplication(
        { userId },
        applicationId,
        body,
      );
      const latestInterviews =
        await this.getLatestInterviewsByApplicationId(userId);

      return this.withCompanySummary(toMiniappApplicationDetail(
        this.attachLatestInterview(application, latestInterviews),
      ), await this.getCompanySummary(application.companyId));
    } catch (error) {
      mapMiniappApplicationError(error);
    }
  }

  getDetail(
    scope: { userId: string | undefined },
    applicationId: string,
  ): Promise<MiniappApplicationRecordDetailDto> {
    return this.getDetailRead(scope, applicationId);
  }

  async getDetailRead(
    scope: { userId: string | undefined },
    applicationId: string,
  ): Promise<MiniappApplicationRecordDetailDto> {
    try {
      const userId = this.requireUserId(scope.userId);
      const application = await this.domainService.getCandidateApplicationRead(
        { userId },
        applicationId,
      );
      assertMiniappSelfScope({ userId }, application);
      const latestInterviews =
        await this.getLatestInterviewsByApplicationId(userId);

      return this.withCompanySummary(toMiniappApplicationDetail(
        this.attachLatestInterview(application, latestInterviews),
      ), await this.getCompanySummary(application.companyId));
    } catch (error) {
      return await mapMiniappApplicationDetailReadError(
        error,
        applicationId,
        this.domainService,
      );
    }
  }

  async createWrite(
    scope: { userId: string | undefined },
    body: MiniappApplicationCreateRequestDto,
  ): Promise<MiniappApplicationCreateResultDto> {
    this.normalizeJobId(body.jobId);

    try {
      const { application, lead } =
        await this.domainService.createMiniappApplicationRuntime(
          scope,
          body,
          (jobId) => this.readPublishedJob(jobId),
          (userId) =>
            this.domainService.getRuntimeCandidateApplicationEligibility(
              userId,
            ),
          (userId, jobId) =>
            this.domainService.findRuntimeCandidateApplication(userId, jobId),
        );
      await this.stationMessageService.push({
        userId: application.userId,
        type: 'delivery_progress',
        title: '投递成功',
        summary: `您已成功投递 ${application.companyName} 的 ${application.jobTitle} 职位。`,
        relatedType: 'application',
        relatedId: application.applicationId,
      });

      const company = await this.getCompanySummary(application.companyId);
      return {
        applicationId: application.applicationId,
        leadId: lead.leadId,
        status: ApplicationStatus.Submitted,
        leadStatus: DeliveryLeadStatus.PendingAssignment,
        submittedAt: application.submittedAt,
        job: this.withCompanySummary({ job: application.jobSnapshot, company: { companyId: application.companyId, companyName: application.companyName } }, company).job,
        company: {
          companyId: application.companyId,
          companyName: company?.companyName ?? application.companyName,
          ...(company?.companyLogoUrl ? { companyLogoUrl: company.companyLogoUrl } : {}),
        },
        resumeSnapshot: {
          resumeSnapshotId: application.resumeSnapshotId,
          resumeId: application.resumeSnapshot.resumeId,
          completion: {
            score: application.resumeSnapshot.completenessScore,
            missingItems: application.resumeSnapshot.missingRequiredFields,
          },
        },
      };
    } catch (error) {
      mapMiniappApplicationError(error);
    }
  }

  private async readPublishedJob(jobId: string) {
    try {
      const job = await this.jobDomainService.getPublishedJob(jobId);
      const company = await this.getCompanySummary(job.companyId);
      return {
        jobId: job.jobId,
        jobGroupId: job.jobGroupId,
        companyId: job.companyId,
        companyName: company?.companyName ?? job.companyName,
        title: job.title,
        status: job.status,
        snapshot: {
          jobId: job.jobId,
          title: job.title,
          ...(job.standardJobName
            ? { standardJobName: job.standardJobName }
            : {}),
          companyId: job.companyId,
          companyName: company?.companyName ?? job.companyName,
          ...(company?.companyLogoUrl ? { companyLogoUrl: company.companyLogoUrl } : {}),
          ...(company?.companyScale ? { companyScale: company.companyScale } : {}),
          ...(company?.companyIndustry ? { companyIndustry: company.companyIndustry } : {}),
          salaryMode: job.salaryMode,
          ...(job.salaryMin != null ? { salaryMin: job.salaryMin } : {}),
          ...(job.salaryMax != null ? { salaryMax: job.salaryMax } : {}),
          ...(job.salaryMonths != null
            ? { salaryMonths: job.salaryMonths }
            : {}),
          headcount: job.headcount,
          experienceRequirement: job.experienceRequirement,
          educationRequirement: job.educationRequirement,
          tags: job.tags ?? [],
          accessibilityTags: job.accessibilityTags ?? [],
          benefits: job.benefits ?? [],
          description: job.description,
          ...(job.workTime ? { workTime: job.workTime } : {}),
          province: job.province,
          city: job.city,
          ...(job.district ? { district: job.district } : {}),
          address: job.address,
          latitude: job.latitude,
          longitude: job.longitude,
          coordinateSystem: job.coordinateSystem ?? 'BD-09',
          publishedAt: job.publishedAt ?? job.updatedAt,
          updatedAt: job.updatedAt,
        },
      };
    } catch (error) {
      if (
        error instanceof JobPostingDomainError &&
        error.code === JobPostingErrorCode.JobNotFound
      )
        return null;
      throw error;
    }
  }

  private async getCompanySummary(companyId: string) {
    return (await this.getCompanySummaries([companyId])).get(companyId);
  }

  private async getCompanySummaries(companyIds: string[]) {
    return this.companySummaryService?.listByCompanyIds(companyIds) ?? new Map<string, PublicCompanySummary>();
  }

  private withCompanySummary<T extends { job: object; company: { companyId: string; companyName: string } }>(item: T, company?: PublicCompanySummary): T {
    if (!company) return item;
    return {
      ...item,
      job: {
        ...item.job,
        companyName: company.companyName,
        ...(company.companyLogoUrl ? { companyLogoUrl: company.companyLogoUrl } : {}),
        ...(company.companyScale ? { companyScale: company.companyScale } : {}),
        ...(company.companyIndustry ? { companyIndustry: company.companyIndustry } : {}),
      },
      company: {
        ...item.company,
        companyName: company.companyName,
        ...(company.companyLogoUrl ? { companyLogoUrl: company.companyLogoUrl } : {}),
      },
    } as T;
  }

  private normalizeJobId(jobId: string): string {
    const normalized = jobId?.trim();

    if (normalized) {
      return normalized;
    }

    throw new BadRequestException({
      success: false,
      error: {
        code: 'MINIAPP_APPLICATION_JOB_ID_REQUIRED',
        message: '职位标识不能为空',
      },
    });
  }

  private requireUserId(userId: string | undefined): string {
    const normalized = userId?.trim();
    if (normalized) {
      return normalized;
    }

    throw new Error('Candidate scope is required');
  }

  private normalizePositiveInteger(
    value: string | undefined,
    fallback: number,
  ): number {
    if (value === undefined) {
      return fallback;
    }

    const parsed = Number(value);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }

    throw new Error('Miniapp application pagination is invalid');
  }

  private async getLatestInterviewsByApplicationId(
    userId: string,
  ): Promise<Map<string, ApplicationInterviewRecord>> {
    const interviews = await this.domainService.listCandidateInterviewsRead(
      { userId },
      {},
    );
    const latestInterviews = new Map<string, ApplicationInterviewRecord>();

    for (const item of interviews.items) {
      if (!latestInterviews.has(item.application.applicationId)) {
        latestInterviews.set(item.application.applicationId, item.interview);
      }
    }

    return latestInterviews;
  }

  private attachLatestInterview(
    application: any,
    latestInterviews: ReadonlyMap<string, ApplicationInterviewRecord>,
  ) {
    const latestInterview = latestInterviews.get(application.applicationId);

    return latestInterview ? { ...application, latestInterview } : application;
  }
}

function mapMiniappApplicationReadError(error: unknown): never {
  const message =
    error instanceof Error ? error.message : 'Miniapp application read failed';

  if (message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}

async function mapMiniappApplicationDetailReadError(
  error: unknown,
  applicationId: string | undefined,
  domainService: ResumeLeadDomainService,
): Promise<never> {
  const message =
    error instanceof Error ? error.message : 'Miniapp application read failed';

  if (message === 'Application not found') {
    if (
      applicationId &&
      (await domainService.hasApplicationRead(applicationId))
    ) {
      throw createDataScopeDeniedException();
    }
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}
