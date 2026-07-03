import { Inject, Injectable } from '@nestjs/common';
import { AuditStatus, miniappDisabilityCertificationStatusMetaMap } from '@nuanyi/shared-kernel';
import { mapDisabilityCertificationDomainError } from '../../disability-certification-error.mapper';
import { DisabilityCertificationAuditTask } from '../../../domain/disability-certification/disability-certification.contracts';
import { DisabilityCertificationDomainService } from '../../../domain/disability-certification/disability-certification.domain-service';
import {
  MiniappDisabilityCertificationCurrentResponseDto,
  MiniappDisabilityCertificationSubmissionResponseDto,
  SubmitMiniappDisabilityCertificationDto,
} from './disability-certification.dto';

@Injectable()
export class MiniappDisabilityCertificationApplicationService {
  constructor(
    @Inject(DisabilityCertificationDomainService)
    private readonly domainService: DisabilityCertificationDomainService,
  ) {}

  getCurrent(scope: { userId: string | undefined }): MiniappDisabilityCertificationCurrentResponseDto {
    try {
      const task = this.domainService.getCurrentByUserId(scope.userId);

      return task ? this.toCurrent(task) : createNotSubmittedCurrent();
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  submit(
    scope: { userId: string | undefined },
    body: SubmitMiniappDisabilityCertificationDto,
  ): MiniappDisabilityCertificationSubmissionResponseDto {
    try {
      return {
        certification: this.toCurrent(
          this.domainService.submit({
            ...body,
            userId: scope.userId ?? '',
          }),
        ),
      };
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  private toCurrent(task: DisabilityCertificationAuditTask): MiniappDisabilityCertificationCurrentResponseDto {
    const statusMeta = toMiniappStatusMeta(task.status);

    return {
      status: task.status,
      statusMeta,
      auditTaskId: task.auditTaskId,
      applicationId: task.applicationId,
      disabilityType: task.disabilityType,
      disabilityLevel: task.disabilityLevel,
      certificateNumberMasked: task.certificateNumberMasked,
      certificateValidFrom: task.certificateValidFrom,
      certificateValidTo: task.certificateValidTo,
      materials: task.materials,
      submittedAt: task.submittedAt,
      reviewedAt: task.reviewedAt,
      rejectReason: task.rejectReason,
      latestUpdatedAt: task.latestUpdatedAt,
      statusHistory: this.domainService.getStatusHistory(task.auditTaskId),
    };
  }
}

function createNotSubmittedCurrent(): MiniappDisabilityCertificationCurrentResponseDto {
  return {
    status: 'not_submitted',
    statusMeta: {
      ...miniappDisabilityCertificationStatusMetaMap.not_submitted,
    },
    auditTaskId: null,
    applicationId: null,
    disabilityType: null,
    disabilityLevel: null,
    certificateNumberMasked: null,
    certificateValidFrom: null,
    certificateValidTo: null,
    materials: [],
    submittedAt: null,
    reviewedAt: null,
    rejectReason: null,
    latestUpdatedAt: null,
    statusHistory: [],
  };
}

function toMiniappStatusMeta(status: AuditStatus.PlatformPending | AuditStatus.Approved | AuditStatus.Rejected) {
  return miniappDisabilityCertificationStatusMetaMap[status];
}
