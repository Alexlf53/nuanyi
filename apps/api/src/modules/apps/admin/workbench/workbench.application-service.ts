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
    const leads = this.resumeLeadDomain.listAdminLeads(scope, {}).items;
    const interviews = this.resumeLeadDomain.listAdminInterviews(scope, {}).items;
    const disabilityTasks = await this.disabilityDomain.list({ page: 1, pageSize: 1 });
    const abnormalStatuses = [InterviewStatus.Rejected, InterviewStatus.Cancelled, InterviewStatus.Expired];

    return {
      audits: {
        companyOnboardingPendingCount: this.companyOnboardingDomain.list('platform_pending').length,
        disabilityCertificationPendingCount: disabilityTasks.statusCounts[AuditStatus.PlatformPending] ?? 0,
        jobPostingPendingCount: this.jobDomain.listAuditTasks({ status: JobStatus.PendingAudit }).items.length,
      },
      applicationLeads: {
        totalCount: leads.length,
        pendingAssignmentCount: leads.filter((item) => item.leadStatus === DeliveryLeadStatus.PendingAssignment).length,
        pendingFollowCount: leads.filter((item) => item.leadStatus === DeliveryLeadStatus.PendingFollow).length,
        followingCount: leads.filter((item) => item.leadStatus === DeliveryLeadStatus.Following).length,
      },
      interviews: {
        totalCount: interviews.length,
        pendingConfirmationCount: interviews.filter((item) => item.interview.status === InterviewStatus.PendingConfirmation).length,
        pendingInterviewCount: interviews.filter((item) => item.interview.status === InterviewStatus.PendingInterview).length,
      },
      abnormalStatusCount: interviews.filter((item) => abnormalStatuses.includes(item.interview.status)).length,
    };
  }
}
