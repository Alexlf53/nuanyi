import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PageResponseDto, toPageMeta } from '../../../../common/dto/pagination.dto';
import { ApplicationStatus, DeliveryLeadStatus } from '@nuanyi/shared-kernel';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import {
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationRecordDetailDto,
  MiniappApplicationRecordListItemDto,
  MiniappApplicationPrecheckRequestDto,
  MiniappApplicationPrecheckResultDto,
} from './application.dto';
import { mapMiniappApplicationError } from './application-error.mapper';
import { toMiniappApplicationDetail, toMiniappApplicationListItem } from '../../resume-lead.mapper';

@Injectable()
export class MiniappApplicationApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService = new StationMessageService(new (require('../../../foundation/messages/station-message.repository').StationMessageRepository)()),
  ) {}

  precheck(
    scope: { userId: string | undefined },
    body: MiniappApplicationPrecheckRequestDto,
  ): MiniappApplicationPrecheckResultDto {
    const jobId = this.normalizeJobId(body.jobId);
    const result = this.domainService.precheckMiniappApplication(scope, body);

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

  list(scope: { userId: string | undefined }, query: { page?: string; pageSize?: string }): PageResponseDto<MiniappApplicationRecordListItemDto> {
    return this.listRead(scope, query);
  }

  listRead(
    scope: { userId: string | undefined },
    query: { page?: string; pageSize?: string },
  ): PageResponseDto<MiniappApplicationRecordListItemDto> {
    try {
      const userId = this.requireUserId(scope.userId);
      const page = this.normalizePositiveInteger(query.page, 1);
      const pageSize = this.normalizePositiveInteger(query.pageSize, 20);
      const items = this.domainService
        .listCandidateApplications({ userId })
        .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
      const start = (page - 1) * pageSize;

      return {
        items: items.slice(start, start + pageSize).map((application) => toMiniappApplicationListItem(this.attachLatestInterview(application))),
        pagination: toPageMeta(page, pageSize, items.length),
      };
    } catch (error) {
      mapMiniappApplicationReadError(error);
    }
  }

  getDetail(scope: { userId: string | undefined }, applicationId: string): MiniappApplicationRecordDetailDto {
    return this.getDetailRead(scope, applicationId);
  }

  getDetailRead(scope: { userId: string | undefined }, applicationId: string): MiniappApplicationRecordDetailDto {
    try {
      const userId = this.requireUserId(scope.userId);
      const application = this.domainService.getCandidateApplication({ userId }, applicationId);

      return toMiniappApplicationDetail(this.attachLatestInterview(application));
    } catch (error) {
      mapMiniappApplicationReadError(error);
    }
  }

  async createWrite(
    scope: { userId: string | undefined },
    body: MiniappApplicationCreateRequestDto,
  ): Promise<MiniappApplicationCreateResultDto> {
    this.normalizeJobId(body.jobId);

    try {
      const { application, lead } = await this.domainService.createMiniappApplication(scope, body);
      this.stationMessageService.push({
        userId: application.userId,
        type: 'delivery_progress',
        title: '投递成功',
        summary: `您已成功投递 ${application.companyName} 的 ${application.jobTitle} 职位。`,
        relatedType: 'application',
        relatedId: application.applicationId,
      });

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

  private normalizePositiveInteger(value: string | undefined, fallback: number): number {
    if (value === undefined) {
      return fallback;
    }

    const parsed = Number(value);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }

    throw new Error('Miniapp application pagination is invalid');
  }

  private attachLatestInterview(application: any) {
    const latestInterview = this.domainService
      .listCandidateInterviews({ userId: application.userId }, {})
      .items
      .find((item) => item.application.applicationId === application.applicationId)?.interview;

    return latestInterview ? { ...application, latestInterview } : application;
  }
}

function mapMiniappApplicationReadError(error: unknown): never {
  const message = error instanceof Error ? error.message : 'Miniapp application read failed';

  if (message === 'Application not found') {
    throw new NotFoundException(message);
  }

  throw new BadRequestException(message);
}
