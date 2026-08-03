import { Inject, Injectable } from '@nestjs/common';
import {
  AdminWorkbenchSummaryDto,
  AuditStatus,
  DeliveryLeadStatus,
  InterviewStatus,
  JobStatus,
} from '@nuanyi/shared-kernel';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { CompanyOnboardingDomainService } from '../../../domain/company-onboarding/company-onboarding.domain-service';
import { DisabilityCertificationDomainService } from '../../../domain/disability-certification/disability-certification.domain-service';
import { JobPostingDomainService } from '../../../domain/jobs/job-posting.domain-service';

@Injectable()
export class AdminWorkbenchApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly resumeLeadDomain: ResumeLeadDomainService,
    @Inject(JobPostingDomainService)
    private readonly jobDomain: JobPostingDomainService,
    @Inject(CompanyOnboardingDomainService)
    private readonly companyOnboardingDomain: CompanyOnboardingDomainService,
    @Inject(DisabilityCertificationDomainService)
    private readonly disabilityDomain: DisabilityCertificationDomainService,
  ) {}

  async getSummary(scope: { accountId: string | undefined }): Promise<AdminWorkbenchSummaryDto> {
    const [leadCounts, interviewCounts, pendingJobs, pendingCompanies] = await Promise.all([
      this.resumeLeadDomain.countAdminLeadStatuses(scope),
      this.resumeLeadDomain.countAdminInterviewStatuses(scope),
      this.jobDomain.listAuditTasksPageRuntime({ status: JobStatus.PendingAudit, page: 1, pageSize: 1 }),
      this.companyOnboardingDomain.countByStatus('platform_pending'),
    ]);
    const disabilityTasks = await this.disabilityDomain.list({ page: 1, pageSize: 1 });
    const pendingJobCount = pendingJobs?.total ?? this.jobDomain.listAuditTasks({ status: JobStatus.PendingAudit }).items.length;
    const leadTotal = Object.values(leadCounts).reduce((sum, count) => sum + count, 0);
    const interviewTotal = [
      InterviewStatus.PendingConfirmation,
      InterviewStatus.Accepted,
      InterviewStatus.Rejected,
      InterviewStatus.Cancelled,
      InterviewStatus.Passed,
      InterviewStatus.NotPassed,
    ].reduce((sum, status) => sum + (interviewCounts[status] ?? 0), 0);

    return {
      audits: {
        companyOnboardingPendingCount: pendingCompanies,
        disabilityCertificationPendingCount: disabilityTasks.statusCounts[AuditStatus.PlatformPending] ?? 0,
        jobPostingPendingCount: pendingJobCount,
      },
      applicationLeads: {
        totalCount: leadTotal,
        pendingAssignmentCount: leadCounts[DeliveryLeadStatus.PendingAssignment] ?? 0,
        pendingFollowCount: leadCounts[DeliveryLeadStatus.PendingFollow] ?? 0,
        followingCount: leadCounts[DeliveryLeadStatus.Following] ?? 0,
      },
      interviews: {
        totalCount: interviewTotal,
        pendingConfirmationCount: interviewCounts[InterviewStatus.PendingConfirmation] ?? 0,
        acceptedCount: interviewCounts[InterviewStatus.Accepted] ?? 0,
        rejectedCount: interviewCounts[InterviewStatus.Rejected] ?? 0,
        cancelledCount: interviewCounts[InterviewStatus.Cancelled] ?? 0,
        passedCount: interviewCounts[InterviewStatus.Passed] ?? 0,
        notPassedCount: interviewCounts[InterviewStatus.NotPassed] ?? 0,
      },
      abnormalStatusCount: [InterviewStatus.Rejected, InterviewStatus.Cancelled]
        .reduce((sum, status) => sum + (interviewCounts[status] ?? 0), 0),
    };
  }
}
