import { ApplicationStatus, DeliveryLeadStatus } from '@nuanyi/shared-kernel';
import { Inject, Injectable } from '@nestjs/common';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import {
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationPrecheckRequestDto,
  MiniappApplicationPrecheckResultDto,
} from './application.dto';
import { mapMiniappApplicationError } from './application-error.mapper';

@Injectable()
export class MiniappApplicationApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
  ) {}

  precheck(
    scope: { userId: string | undefined },
    body: MiniappApplicationPrecheckRequestDto,
  ): MiniappApplicationPrecheckResultDto {
    const result = this.domainService.precheckMiniappApplication(scope, body);

    return {
      canApply: result.canApply,
      jobId: body.jobId,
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

  async createWrite(
    scope: { userId: string | undefined },
    body: MiniappApplicationCreateRequestDto,
  ): Promise<MiniappApplicationCreateResultDto> {
    try {
      const { application, lead } = await this.domainService.createMiniappApplication(scope, body);

      return {
        applicationId: application.applicationId,
        leadId: lead.leadId,
        status: ApplicationStatus.Submitted,
        leadStatus: DeliveryLeadStatus.PendingAssignment,
        submittedAt: application.submittedAt,
        job: {
          jobId: application.jobId,
          jobGroupId: application.jobGroupId,
          title: application.jobTitle,
        },
        company: {
          companyId: application.companyId,
          companyName: application.companyName,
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
}
