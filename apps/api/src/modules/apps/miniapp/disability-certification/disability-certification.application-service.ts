import { Inject, Injectable } from '@nestjs/common';
import {
  AuditStatus,
  DisabilityCertificationMaterialDto,
  miniappDisabilityCertificationStatusMetaMap,
  MiniappDisabilityCertificationUploadPreparationDto,
} from '@nuanyi/shared-kernel';
import { mapDisabilityCertificationDomainError } from '../../disability-certification-error.mapper';
import { DisabilityCertificationAuditTask } from '../../../domain/disability-certification/disability-certification.contracts';
import { DisabilityCertificationDomainService } from '../../../domain/disability-certification/disability-certification.domain-service';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import {
  DisabilityCertificationDomainError,
  DisabilityCertificationErrorCode,
} from '../../../domain/disability-certification/disability-certification.errors';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import {
  MiniappDisabilityCertificationCurrentResponseDto,
  MiniappDisabilityCertificationSubmissionResponseDto,
  MiniappDisabilityCertificationUploadPreparationResponseDto,
  PrepareMiniappDisabilityCertificationUploadDto,
  SubmitMiniappDisabilityCertificationDto,
} from './disability-certification.dto';

@Injectable()
export class MiniappDisabilityCertificationApplicationService {
  constructor(
    @Inject(DisabilityCertificationDomainService)
    private readonly domainService: DisabilityCertificationDomainService,
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService,
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
  ) {}

  async getCurrent(requestContext: RequestContext): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
    try {
      const session = this.miniappSessionService.fromRequestContext(requestContext);
      const task = await this.domainService.getCurrentByUserId(session.userId);

      return task ? await this.toCurrent(task) : createNotSubmittedCurrent();
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async submit(
    requestContext: RequestContext,
    body: SubmitMiniappDisabilityCertificationDto,
  ): Promise<MiniappDisabilityCertificationSubmissionResponseDto> {
    try {
      const session = this.miniappSessionService.fromRequestContext(requestContext);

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

  async prepareUpload(
    requestContext: RequestContext,
    body: PrepareMiniappDisabilityCertificationUploadDto,
  ): Promise<MiniappDisabilityCertificationUploadPreparationResponseDto> {
    try {
      const session = this.miniappSessionService.fromRequestContext(requestContext);
      const fileName = body.fileName?.trim();

      if (!fileName) {
        throw new DisabilityCertificationDomainError(
          DisabilityCertificationErrorCode.InvalidUploadPreparation,
          '上传文件名必填',
        );
      }
      return {
        ...this.materialAccessService.createDevUploadPreparation({
          userId: session.userId,
          fileName,
          mimeType: body.mimeType,
          fileSize: body.fileSize,
        }),
        allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
        note: '开发态上传准备口仅用于前端接线，正式 OSS 上传将替换当前 token/url 语义。',
      } satisfies MiniappDisabilityCertificationUploadPreparationDto;
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  private async toCurrent(task: DisabilityCertificationAuditTask): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
    const statusMeta = toMiniappStatusMeta(task.status);

    return {
      status: task.status,
      statusMeta,
      canResubmit: task.status === AuditStatus.Rejected,
      resubmitMessage: task.status === AuditStatus.Rejected ? '审核驳回后可按原因修改材料并重新提交。' : null,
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
    canResubmit: false,
    resubmitMessage: null,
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
