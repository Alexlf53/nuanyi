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
    const applications = this.resumeLeadDomain.listEnterpriseApplications(scope, {}).items;
    const interviews = this.resumeLeadDomain.listEnterpriseInterviews(scope, {}).items;
    const jobs = this.jobDomain.listByCompany(this.requireCompanyId(scope.companyId));
    const today = new Date().toISOString().slice(0, 10);

    const pendingApplicationStatuses = [
      ApplicationStatus.Submitted,
      ApplicationStatus.Viewed,
      ApplicationStatus.SuitablePendingInvite,
      ApplicationStatus.ContinueProcessing,
    ];

    return {
      applications: {
        pendingCount: applications.filter((item) => pendingApplicationStatuses.includes(item.status)).length,
        viewedCount: applications.filter((item) => item.status === ApplicationStatus.Viewed).length,
        suitablePendingInviteCount: applications.filter((item) => item.status === ApplicationStatus.SuitablePendingInvite).length,
      },
      interviews: {
        pendingConfirmationCount: interviews.filter((item) => item.interview.status === InterviewStatus.PendingConfirmation).length,
        pendingInterviewCount: interviews.filter((item) => item.interview.status === InterviewStatus.PendingInterview).length,
        todayCount: interviews.filter((item) => item.interview.interviewTime?.startsWith(today)).length,
      },
      platformOverrideReminderCount: applications.filter((item) =>
        item.statusSource === 'platform' || item.statusHistory.some((history) => history.sourceType === 'platform'),
      ).length,
      jobs: {
        totalCount: jobs.length,
        draftCount: jobs.filter((item) => item.status === JobStatus.Draft).length,
        pendingAuditCount: jobs.filter((item) => item.status === JobStatus.PendingAudit).length,
        publishedCount: jobs.filter((item) => item.status === JobStatus.Published).length,
        offlineCount: jobs.filter((item) => item.status === JobStatus.Offline).length,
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
}
