import { Inject, Injectable } from '@nestjs/common';
import {
  AuditStatus,
  InterviewStatus,
  MiniappDisabilityCertificationStatus,
  MiniappOverviewSummaryDto,
} from '@nuanyi/shared-kernel';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { StationMessageService } from '../../../foundation/messages/station-message.service';

@Injectable()
export class MiniappOverviewApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly resumeLeadDomain: ResumeLeadDomainService,
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService,
  ) {}

  async getOverview(scope: { userId: string | undefined }): Promise<MiniappOverviewSummaryDto> {
    const resume = this.resumeLeadDomain.getCurrentResume(scope);
    const applications = this.resumeLeadDomain.listCandidateApplications(scope);
    const interviews = this.resumeLeadDomain.listCandidateInterviews(scope, {}).items;
    const userId = this.requireUserId(scope.userId);

    return {
      applications: {
        totalCount: applications.length,
        pendingConfirmationInterviewCount: interviews.filter((item) => item.interview.status === InterviewStatus.PendingConfirmation).length,
        pendingInterviewCount: interviews.filter((item) => item.interview.status === InterviewStatus.PendingInterview).length,
      },
      messages: {
        unreadCount: await this.stationMessageService.unreadCount(userId),
      },
      certification: {
        realnameStatus: resume.basicInfo.name ? 'verified' : 'missing',
        disabilityCertificationStatus: this.toCertificationStatus(resume.disabilityInfo.disabilityAuthStatus),
      },
      resume: {
        completenessScore: resume.completenessScore,
        missingRequiredFields: resume.missingRequiredFields,
      },
    };
  }

  private requireUserId(userId: string | undefined) {
    const normalized = userId?.trim();
    if (!normalized) {
      throw new Error('Miniapp user scope is required');
    }
    return normalized;
  }

  private toCertificationStatus(status: string | undefined): MiniappDisabilityCertificationStatus {
    if (status === AuditStatus.PlatformPending || status === AuditStatus.Approved || status === AuditStatus.Rejected) {
      return status;
    }
    return 'not_submitted';
  }
}
