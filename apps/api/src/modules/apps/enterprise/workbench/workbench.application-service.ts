import { Inject, Injectable } from '@nestjs/common';
import {
  ApplicationStatus,
  EnterpriseWorkbenchSummaryDto,
  InterviewStatus,
  JobStatus,
} from '@nuanyi/shared-kernel';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';

@Injectable()
export class EnterpriseWorkbenchApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly resumeLeadDomain: ResumeLeadDomainService,
    @Inject(JobPostingDomainService)
    private readonly jobDomain: JobPostingDomainService,
  ) {}

  async getSummary(scope: { companyId: string | undefined; accountId: string | undefined }): Promise<EnterpriseWorkbenchSummaryDto> {
    const companyId = this.requireCompanyId(scope.companyId);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);
    const [applicationCounts, interviewCounts, todayCount, platformOverrideCount, jobs] = await Promise.all([
      this.resumeLeadDomain.countEnterpriseApplicationStatuses(scope),
      this.resumeLeadDomain.countEnterpriseInterviewStatuses(scope),
      this.resumeLeadDomain.countEnterpriseInterviewsToday(scope, todayStart, todayEnd),
      this.resumeLeadDomain.countEnterprisePlatformOverrides(scope),
      this.countJobs(companyId),
    ]);

    const pendingApplicationStatuses = [
      ApplicationStatus.Submitted,
      ApplicationStatus.Viewed,
      ApplicationStatus.SuitablePendingInvite,
      ApplicationStatus.ContinueProcessing,
    ];

    return {
      applications: {
        pendingCount: pendingApplicationStatuses.reduce((sum, status) => sum + (applicationCounts[status] ?? 0), 0),
        submittedCount: applicationCounts[ApplicationStatus.Submitted] ?? 0,
        viewedCount: applicationCounts[ApplicationStatus.Viewed] ?? 0,
        suitablePendingInviteCount: applicationCounts[ApplicationStatus.SuitablePendingInvite] ?? 0,
        continueProcessingCount: applicationCounts[ApplicationStatus.ContinueProcessing] ?? 0,
      },
      interviews: {
        pendingConfirmationCount: interviewCounts[InterviewStatus.PendingConfirmation] ?? 0,
        pendingInterviewCount: interviewCounts[InterviewStatus.PendingInterview] ?? 0,
        todayCount,
      },
      platformOverrideReminderCount: platformOverrideCount,
      jobs: {
        totalCount: jobs.total,
        draftCount: jobs.byStatus[JobStatus.Draft] ?? 0,
        pendingAuditCount: jobs.byStatus[JobStatus.PendingAudit] ?? 0,
        publishedCount: jobs.byStatus[JobStatus.Published] ?? 0,
        offlineCount: jobs.byStatus[JobStatus.Offline] ?? 0,
      },
    };
  }

  private requireCompanyId(companyId: string | undefined) {
    const normalized = companyId?.trim();
    if (!normalized) {
      throw new Error('Enterprise scope is required');
    }
    return normalized;
  }

  private async countJobs(companyId: string): Promise<{ total: number; byStatus: Record<string, number> }> {
    const statuses = [JobStatus.Draft, JobStatus.PendingAudit, JobStatus.Published, JobStatus.Offline];
    const results = await Promise.all(statuses.map((status) => this.jobDomain.listByCompanyPageRuntime({ companyId, status, page: 1, pageSize: 1 })));
    if (results.every(Boolean)) {
      return {
        total: results.reduce((sum, result) => sum + (result?.total ?? 0), 0),
        byStatus: Object.fromEntries(statuses.map((status, index) => [status, results[index]?.total ?? 0])),
      };
    }
    const jobs = this.jobDomain.listByCompany(companyId);
    return {
      total: jobs.length,
      byStatus: Object.fromEntries(statuses.map((status) => [status, jobs.filter((job) => job.status === status).length])),
    };
  }
}
