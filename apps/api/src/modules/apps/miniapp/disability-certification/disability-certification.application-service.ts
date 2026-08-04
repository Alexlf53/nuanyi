import { Inject, Injectable } from '@nestjs/common';
import {
  AuditStatus,
  DisabilityCertificationMaterialDto,
  miniappDisabilitySupplementaryUploadMimeTypes,
  miniappImageUploadMaxFileSizeBytes,
  miniappImageUploadMimeTypes,
  miniappDisabilityCertificationStatusMetaMap,
  MiniappDisabilityCertificationUploadPreparationDto,
} from '@nuanyi/shared-kernel';
import { mapDisabilityCertificationDomainError } from '../../disability-certification-error.mapper';
import { DisabilityCertificationAuditTask } from '../../../domain/disability-certification/disability-certification.contracts';
import { DisabilityCertificationDomainService } from '../../../domain/disability-certification/disability-certification.domain-service';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { createAuthHttpException } from '../../../foundation/auth/auth-error-response';
import { PrismaService } from '../../../foundation/database/prisma.service';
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
  CommitMiniappDisabilityCertificationMaterialUploadDto,
  SubmitMiniappDisabilityCertificationDto,
} from './disability-certification.dto';
import { DisabilityCertificationMaterialDraftRepository } from './disability-certification-material-draft.repository';
import { CandidateProfilePrismaRepository } from '../../../domain/applications/candidate-profile.prisma-repository';
import type { ResumeRecord } from '../../../domain/applications/resume-lead.contracts';

const imageMimeTypes = miniappImageUploadMimeTypes;
const supplementaryMimeTypes = miniappDisabilitySupplementaryUploadMimeTypes;

export interface CandidateProfileReader {
  get(userId: string): Promise<Pick<ResumeRecord, 'basicInfo'> | null>;
}

@Injectable()
export class MiniappDisabilityCertificationApplicationService {
  constructor(
    @Inject(DisabilityCertificationDomainService)
    private readonly domainService: DisabilityCertificationDomainService,
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService,
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
    @Inject(DisabilityCertificationMaterialDraftRepository)
    private readonly draftRepository: DisabilityCertificationMaterialDraftRepository,
    @Inject(CandidateProfilePrismaRepository)
    private readonly candidateProfiles: CandidateProfileReader,
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
  ) {}

  async getCurrent(requestContext: RequestContext): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
    try {
      const session = this.miniappSessionService.fromRequestContext(requestContext);
      const task = await this.domainService.getCurrentReadByUserId(session.userId);

      return task
        ? await this.toCurrentWithStatusHistory(task, task.status === AuditStatus.Rejected
          ? await this.ensureRejectedMaterials(session.userId, task)
          : undefined, task.statusHistory)
        : this.toNotSubmittedCurrent(await this.draftRepository.list(session.userId));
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
      const resume = await this.candidateProfiles.get(session.userId);
      const realName = resume?.basicInfo.name?.trim();
      const mobile = resume?.basicInfo.mobile?.trim();
      if (!realName || !mobile) {
        throw new DisabilityCertificationDomainError(
          DisabilityCertificationErrorCode.InvalidSubmission,
          '请先完善简历中的真实姓名和手机号',
        );
      }

      const current = await this.domainService.getCurrentByUserId(session.userId);
      const drafts = current?.status === AuditStatus.Rejected
        ? await this.ensureRejectedMaterials(session.userId, current)
        : await this.draftRepository.list(session.userId);
      const task = await this.domainService.submit({
        ...body,
        materials: drafts.map((material) => ({
          materialType: toMaterialType(material.materialType), materialId: material.id, fileName: material.fileName,
          fileUrl: material.fileUrl, mimeType: material.mimeType ?? undefined, fileSize: material.fileSize ?? undefined,
        })),
        userId: session.userId,
        applicantRealName: realName,
        applicantMobile: mobile,
      });
      await this.draftRepository.clear(session.userId);
      return {
        certification: await this.toCurrent(
          task,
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
      await this.ensureEditableMaterials(session.userId);
      const fileName = body.fileName?.trim();

      if (!fileName) {
        throw new DisabilityCertificationDomainError(
          DisabilityCertificationErrorCode.InvalidUploadPreparation,
          '上传文件名必填',
        );
      }
      const mimeType = normalizeMaterialMimeType(body.mimeType, body.materialType);
      const fileSize = normalizeFileSize(body.fileSize);
      return {
        ...await this.materialAccessService.createDevUploadPreparation({
          userId: session.userId,
          fileName,
          mimeType,
          fileSize,
        }),
        allowedMimeTypes: allowedMimeTypes(body.materialType),
        note: '开发态上传准备口仅用于前端接线，正式 OSS 上传将替换当前 token/url 语义。',
      } satisfies MiniappDisabilityCertificationUploadPreparationDto;
    } catch (error) {
      mapDisabilityCertificationDomainError(error);
    }
  }

  async commitMaterialUpload(
    requestContext: RequestContext,
    body: CommitMiniappDisabilityCertificationMaterialUploadDto,
  ): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
    try {
      const session = this.miniappSessionService.fromRequestContext(requestContext);
      const current = await this.ensureEditableMaterials(session.userId);
      const fileName = body.fileName?.trim();
      if (!fileName || !body.fileId?.trim() || !body.uploadToken?.trim()) {
        throw new DisabilityCertificationDomainError(DisabilityCertificationErrorCode.InvalidUploadPreparation, '上传材料参数无效');
      }
      const mimeType = normalizeMaterialMimeType(body.mimeType, body.materialType);
      const fileSize = normalizeFileSize(body.fileSize);
      if (body.replaceFileId && !await this.draftRepository.findById(session.userId, body.replaceFileId)) {
        throw new DisabilityCertificationDomainError(DisabilityCertificationErrorCode.InvalidUploadPreparation, '无权替换当前材料');
      }
      const uploadSession = await this.materialAccessService.consumeUploadedDevMaterial({ uploadToken: body.uploadToken, userId: session.userId, fileId: body.fileId, fileName, mimeType, fileSize });
      const upload = this.materialAccessService.createDevUploadResult(uploadSession);
      try {
        const existing = await this.draftRepository.list(session.userId);
        if (body.materialType === 'supplementary' && !body.replaceFileId && existing.filter((item) => item.materialType === 'supplementary').length >= 5) {
          throw new DisabilityCertificationDomainError(DisabilityCertificationErrorCode.InvalidUploadPreparation, '补充材料最多五份');
        }
        await this.draftRepository.replace({ id: body.fileId, userId: session.userId, materialType: body.materialType, fileName, fileUrl: upload.fileUrl, mimeType, fileSize, uploadToken: body.uploadToken, replaceMaterialId: body.replaceFileId });
      } catch (error) {
        await this.materialAccessService.releaseConsumedDevMaterial(body.uploadToken);
        throw error;
      }
      const materials = await this.draftRepository.list(session.userId);
      return current
        ? await this.toCurrent(current, materials)
        : this.toNotSubmittedCurrent(materials);
    } catch (error) { mapDisabilityCertificationDomainError(error); }
  }

  async deleteMaterial(requestContext: RequestContext, fileId: string): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
    try {
      const session = this.miniappSessionService.fromRequestContext(requestContext);
      const current = await this.ensureEditableMaterials(session.userId);
      const deleted = await this.draftRepository.delete(session.userId, fileId);
      if (!deleted) throw new DisabilityCertificationDomainError(DisabilityCertificationErrorCode.InvalidUploadPreparation, '无权删除当前材料');
      if (!deleted.uploadToken.startsWith('rejected-material-')) {
        await this.materialAccessService.deleteDevUpload(deleted.uploadToken);
      }
      const materials = await this.draftRepository.list(session.userId);
      return current
        ? await this.toCurrent(current, materials)
        : this.toNotSubmittedCurrent(materials);
    } catch (error) { mapDisabilityCertificationDomainError(error); }
  }

  async readMaterialThumbnail(requestContext: RequestContext, fileId: string, width: 128 | 256) {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    const material = await this.prisma.file.findFirst({
      where: { id: fileId, ownerType: 'user', ownerId: userId, purpose: 'disability_certificate' },
      select: { id: true },
    });
    if (!material) throw createAuthHttpException(403, 'MATERIAL_ACCESS_FORBIDDEN', '无权访问该材料');
    return this.materialAccessService.ensureDevMaterialThumbnail(material.id, width);
  }

  private async ensureEditableMaterials(userId: string): Promise<DisabilityCertificationAuditTask | null> {
    const current = await this.domainService.getCurrentByUserId(userId);
    if (!current) return null;
    if (current.status !== AuditStatus.Rejected) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.SubmissionConflict,
        '仅未提交或审核驳回的残疾证认证可修改材料',
      );
    }
    await this.ensureRejectedMaterials(userId, current);
    return current;
  }

  private ensureRejectedMaterials(userId: string, task: DisabilityCertificationAuditTask) {
    return this.draftRepository.initializeFromRejectedCertification(
      userId,
      task.materials.map((material) => {
        if (!material.materialType) {
          throw new DisabilityCertificationDomainError(
            DisabilityCertificationErrorCode.InvalidSubmission,
            '残疾证材料槽位无效',
          );
        }
        return { ...material, materialType: material.materialType };
      }),
    );
  }

  private async toCurrent(
    task: DisabilityCertificationAuditTask,
    draftMaterials?: Awaited<ReturnType<DisabilityCertificationMaterialDraftRepository['list']>>,
  ): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
    return this.toCurrentWithStatusHistory(
      task,
      draftMaterials,
      await this.domainService.getStatusHistory(task.auditTaskId),
    );
  }

  private async toCurrentWithStatusHistory(
    task: DisabilityCertificationAuditTask,
    draftMaterials: Awaited<ReturnType<DisabilityCertificationMaterialDraftRepository['list']>> | undefined,
    statusHistory: Awaited<ReturnType<DisabilityCertificationDomainService['getStatusHistory']>>,
  ): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
    const statusMeta = toMiniappStatusMeta(task.status);
    const materials = draftMaterials
      ? draftMaterials.map(toPublicDraftMaterial)
      : task.materials.map(toPublicMaterial);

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
      materials: await this.withThumbnailUrls(materials),
      submittedAt: task.submittedAt,
      reviewedAt: task.reviewedAt,
      rejectReason: task.rejectReason,
      latestUpdatedAt: task.latestUpdatedAt,
      statusHistory,
    };
  }

  private async toNotSubmittedCurrent(
    materials: Array<{ id: string; materialType: string; fileName: string; mimeType: string | null; fileSize: number | null; createdAt: Date }>,
  ): Promise<MiniappDisabilityCertificationCurrentResponseDto> {
    const current = createNotSubmittedCurrent(materials);
    return { ...current, materials: await this.withThumbnailUrls(current.materials) };
  }

  private async withThumbnailUrls(materials: DisabilityCertificationMaterialDto[]): Promise<DisabilityCertificationMaterialDto[]> {
    const thumbnails = await this.prisma.materialThumbnail.findMany({
      where: { fileId: { in: materials.map((material) => material.fileId) }, width: { in: [128, 256] } },
      select: { fileId: true, width: true },
    });
    const widthsByFileId = new Map<string, Set<number>>();
    for (const thumbnail of thumbnails) {
      const widths = widthsByFileId.get(thumbnail.fileId) ?? new Set<number>();
      widths.add(thumbnail.width);
      widthsByFileId.set(thumbnail.fileId, widths);
    }
    return materials.map((material) => {
      const widths = widthsByFileId.get(material.fileId);
      const isImage = material.mimeType?.startsWith('image/') === true;
      return {
        ...material,
        ...(isImage ? { thumbnail128Url: `/api/v1/miniapp/disability-certification/materials/${encodeURIComponent(material.fileId)}/thumbnail/128` } : {}),
        ...(isImage && widths?.has(256) ? { thumbnail256Url: `/api/v1/miniapp/disability-certification/materials/${encodeURIComponent(material.fileId)}/thumbnail/256` } : {}),
      };
    });
  }
}

function createNotSubmittedCurrent(materials: Array<{ id: string; materialType: string; fileName: string; mimeType: string | null; fileSize: number | null; createdAt: Date }> = []): MiniappDisabilityCertificationCurrentResponseDto {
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
    materials: materials.map((material) => ({ fileId: material.id, materialType: toMaterialType(material.materialType), fileName: material.fileName, mimeType: material.mimeType ?? undefined, fileSize: material.fileSize ?? undefined, uploadedAt: material.createdAt.toISOString() })),
    submittedAt: null,
    reviewedAt: null,
    rejectReason: null,
    latestUpdatedAt: null,
    statusHistory: [],
  };
}

function toMaterialType(value: string): 'certificate_front' | 'certificate_back' | 'supplementary' {
  if (value === 'certificate_front' || value === 'certificate_back' || value === 'supplementary') return value;
  throw new DisabilityCertificationDomainError(DisabilityCertificationErrorCode.InvalidUploadPreparation, '残疾证材料槽位无效');
}

function allowedMimeTypes(materialType: string): string[] {
  return materialType === 'supplementary' ? [...supplementaryMimeTypes] : [...imageMimeTypes];
}
function normalizeMaterialMimeType(value: unknown, materialType: string): string {
  const mimeType = typeof value === 'string' ? value.toLowerCase().trim() : '';
  if (!allowedMimeTypes(toMaterialType(materialType)).includes(mimeType)) throw new DisabilityCertificationDomainError(DisabilityCertificationErrorCode.InvalidUploadPreparation, '材料文件类型无效');
  return mimeType;
}
function normalizeFileSize(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0 || value > miniappImageUploadMaxFileSizeBytes) throw new DisabilityCertificationDomainError(DisabilityCertificationErrorCode.InvalidUploadPreparation, '材料文件大小无效');
  return value;
}

function toPublicMaterial(
  material: DisabilityCertificationAuditTask['materials'][number],
): DisabilityCertificationMaterialDto {
  return {
    fileId: material.materialId,
    materialType: material.materialType,
    fileName: material.fileName,
    mimeType: material.mimeType,
    fileSize: material.fileSize,
    uploadedAt: material.uploadedAt,
  };
}

function toPublicDraftMaterial(
  material: Awaited<ReturnType<DisabilityCertificationMaterialDraftRepository['list']>>[number],
): DisabilityCertificationMaterialDto {
  return {
    fileId: material.id,
    materialType: toMaterialType(material.materialType),
    fileName: material.fileName,
    mimeType: material.mimeType ?? undefined,
    fileSize: material.fileSize ?? undefined,
    uploadedAt: material.createdAt.toISOString(),
  };
}

function toMiniappStatusMeta(status: AuditStatus.PlatformPending | AuditStatus.Approved | AuditStatus.Rejected) {
  return miniappDisabilityCertificationStatusMetaMap[status];
}
