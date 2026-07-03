import { Inject, Injectable } from '@nestjs/common';
import {
  AuditStatus,
  DisabilityCertificationMaterialDto,
  miniappDisabilityCertificationStatusMetaMap,
} from '@nuanyi/shared-kernel';
import { mapDisabilityCertificationDomainError } from '../../disability-certification-error.mapper';
import { DisabilityCertificationAuditTask } from '../../../domain/disability-certification/disability-certification.contracts';
import { DisabilityCertificationDomainService } from '../../../domain/disability-certification/disability-certification.domain-service';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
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
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService,
  ) {}

  async getCurrent(scope: { userId: string | undefined }): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
    try {
      const session = this.miniappSessionService.resolve(scope);
      const task = await this.domainService.getCurrentByUserId(session.userId);

      return task ? await this.toCurrent(task) : createNotSubmittedCurrent();
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async submit(
    scope: { userId: string | undefined },
    body: SubmitMiniappDisabilityCertificationDto,
  ): Promise<MiniappDisabilityCertificationSubmissionResponseDto> {
    try {
      const session = this.miniappSessionService.resolve(scope);

      return {
        certification: await this.toCurrent(
          await this.domainService.submit({
            ...body,
            userId: session.userId,
          }),
        ),
      };
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  private async toCurrent(task: DisabilityCertificationAuditTask): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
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
      materials: task.materials.map(toPublicMaterial),
      submittedAt: task.submittedAt,
      reviewedAt: task.reviewedAt,
      rejectReason: task.rejectReason,
      latestUpdatedAt: task.latestUpdatedAt,
      statusHistory: await this.domainService.getStatusHistory(task.auditTaskId),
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

function toPublicMaterial(
  material: DisabilityCertificationAuditTask['materials'][number],
): DisabilityCertificationMaterialDto {
  return {
    materialId: material.materialId,
    fileName: material.fileName,
    mimeType: material.mimeType,
    fileSize: material.fileSize,
    uploadedAt: material.uploadedAt,
  };
}

function toMiniappStatusMeta(status: AuditStatus.PlatformPending | AuditStatus.Approved | AuditStatus.Rejected) {
  return miniappDisabilityCertificationStatusMetaMap[status];
}
