import { Inject, Injectable } from '@nestjs/common';
import { AuditStatus } from '@nuanyi/shared-kernel';
import {
  DISABILITY_CERTIFICATION_REVIEWABLE_STATUS,
  DisabilityCertificationAuditListResult,
  DisabilityCertificationAuditType,
  DisabilityCertificationAuditLogsResult,
  DisabilityCertificationAuditQuery,
  DisabilityCertificationAuditTask,
  DisabilityCertificationCurrentReadTask,
  DisabilityCertificationSubmittedAuditTask,
  DisabilityCertificationLogOperations,
  DisabilityCertificationOperationLogEntry,
  ReviewDisabilityCertificationAuditInput,
  DisabilityCertificationStatusHistoryEntry,
  SubmitDisabilityCertificationInput,
} from './disability-certification.contracts';
import {
  DisabilityCertificationDomainError,
  DisabilityCertificationErrorCode,
} from './disability-certification.errors';
import {
  DISABILITY_CERTIFICATION_REPOSITORY,
  DisabilityCertificationRepositoryListQuery,
  DisabilityCertificationRepositoryPort,
} from './disability-certification.repository';
import { isSafePublicMaterialUrl } from '../../foundation/files/material-access';

@Injectable()
export class DisabilityCertificationDomainService {
  constructor(
    @Inject(DISABILITY_CERTIFICATION_REPOSITORY)
    private readonly repository: DisabilityCertificationRepositoryPort,
  ) {}

  async list(query: DisabilityCertificationAuditQuery = {}): Promise<DisabilityCertificationAuditListResult> {
    const status = this.normalizeStatus(query.status);
    const result = await this.repository.search({
      keyword: query.keyword?.trim() || undefined,
      status,
      disabilityType: query.disabilityType?.trim() || undefined,
      disabilityLevel: query.disabilityLevel?.trim() || undefined,
      submittedFrom: query.submittedFrom,
      submittedTo: query.submittedTo,
      page: query.page,
      pageSize: query.pageSize,
      reviewerAccountId: query.reviewerAccountId?.trim() || undefined,
    } satisfies DisabilityCertificationRepositoryListQuery);

    return {
      items: result.items,
      total: result.total,
      statusCounts: result.statusCounts,
    };
  }

  async getById(auditTaskId: string): Promise<DisabilityCertificationAuditTask> {
    const task = await this.repository.findById(auditTaskId);

    if (!task) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.AuditTaskNotFound,
        '残疾证审核任务不存在',
      );
    }

    return task;
  }

  async getByIdForReviewer(
    auditTaskId: string,
    reviewerAccountId: string,
  ): Promise<DisabilityCertificationAuditTask> {
    const result = await this.repository.search({
      keyword: auditTaskId,
      reviewerAccountId: reviewerAccountId.trim(),
      page: 1,
      pageSize: 1,
    });
    const task = result.items.find((item) => item.auditTaskId === auditTaskId);

    if (!task) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.AuditTaskNotFound,
        '残疾证审核任务不存在',
      );
    }

    return task;
  }

  async getCurrentByUserId(userId: string | undefined): Promise<DisabilityCertificationAuditTask | null> {
    return this.repository.findLatestByUserId(this.requireUserId(userId));
  }

  async getCurrentReadByUserId(userId: string | undefined): Promise<DisabilityCertificationCurrentReadTask | null> {
    return this.repository.findCurrentReadByUserId(this.requireUserId(userId));
  }

  async submit(input: SubmitDisabilityCertificationInput): Promise<DisabilityCertificationAuditTask> {
    const userId = this.requireUserId(input.userId);
    const current = await this.repository.findLatestByUserId(userId);

    if (current && current.status !== AuditStatus.Rejected) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.SubmissionConflict,
        '仅未提交或审核驳回的残疾证认证可提交',
      );
    }

    const normalized = this.normalizeSubmission(input);
    const now = new Date().toISOString();
    const applicationId = current?.applicationId ?? this.repository.createApplicationId();
    const task: DisabilityCertificationSubmittedAuditTask = {
      auditTaskId: current?.auditTaskId ?? this.repository.createAuditTaskId(),
      auditType: current?.auditType ?? DisabilityCertificationAuditType,
      applicationId,
      applicant: {
        userId,
        name: input.applicantRealName,
        mobile: input.applicantMobile,
        mobileMasked: maskMobile(input.applicantMobile),
        realName: input.applicantRealName,
      },
      disabilityType: normalized.disabilityType,
      disabilityLevel: normalized.disabilityLevel,
      certificateNumber: normalized.certificateNumber,
      certificateNumberMasked: maskCertificateNumber(normalized.certificateNumber),
      certificateValidFrom: normalized.certificateValidFrom,
      certificateValidTo: normalized.certificateValidTo,
      materials: normalized.materials.map((material) => ({
        materialId: material.materialId,
        materialType: material.materialType,
        fileName: material.fileName,
        fileUrl: material.fileUrl,
        mimeType: material.mimeType,
        fileSize: material.fileSize,
        uploadedAt: now,
      })),
      status: AuditStatus.PlatformPending,
      rejectReason: null,
      submittedAt: now,
      reviewedAt: null,
      latestUpdatedAt: now,
      reviewerId: null,
      riskResult: current?.riskResult ?? null,
    };

    const historyCount = (await this.repository.listStatusHistory(task.auditTaskId)).length;
    const logCount = (await this.repository.listOperationLogs(task.auditTaskId)).length;
    const history = {
      historyId: `${task.auditTaskId}:history-${historyCount + 1}`,
      fromStatus: current?.status ?? null,
      toStatus: AuditStatus.PlatformPending as DisabilityCertificationAuditTask['status'],
      operatorId: userId,
      remark: '用户提交残疾证审核',
      createdAt: now,
      action: 'submit' as const,
      actorId: userId,
      actorType: 'miniapp_user' as const,
      reason: null,
      source: 'miniapp' as const,
    };
    const log = {
      logId: `${task.auditTaskId}:log-${logCount + 1}`,
      operation: DisabilityCertificationLogOperations.Submit,
      operatorId: userId,
      remark: null,
      createdAt: now,
      action: 'submit' as const,
      actorId: userId,
      actorType: 'miniapp_user' as const,
      fromStatus: current?.status ?? null,
      toStatus: AuditStatus.PlatformPending as DisabilityCertificationAuditTask['status'],
      reason: null,
      source: 'miniapp' as const,
    };

    return this.repository.submit(task, history, log);
  }

  async review(input: ReviewDisabilityCertificationAuditInput): Promise<DisabilityCertificationAuditTask> {
    if (input.result !== 'approved' && input.result !== 'rejected') {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidReviewResult,
        '审核结果必须为 approved 或 rejected',
      );
    }

    const rejectReason = input.rejectReason?.trim();
    if (input.result === 'rejected' && !rejectReason) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.RejectReasonRequired,
        '驳回原因必填',
      );
    }
    if (input.result === 'rejected' && rejectReason && rejectReason.length > 100) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.RejectReasonRequired,
        '驳回原因需在 100 字以内',
      );
    }

    const task = await this.getById(input.auditTaskId);
    if (task.status !== DISABILITY_CERTIFICATION_REVIEWABLE_STATUS) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.TerminalAuditTask,
        '仅待审核残疾证认证可审核',
      );
    }

    const now = new Date().toISOString();
    const nextStatus: DisabilityCertificationAuditTask['status'] =
      input.result === 'approved' ? AuditStatus.Approved : AuditStatus.Rejected;
    const reviewedTask = {
      ...task,
      status: nextStatus,
      rejectReason: input.result === 'rejected' ? rejectReason ?? null : null,
      reviewedAt: now,
      latestUpdatedAt: now,
      reviewerId: input.reviewerId ?? null,
    };

    const historyCount = (await this.repository.listStatusHistory(task.auditTaskId)).length;
    const logCount = (await this.repository.listOperationLogs(task.auditTaskId)).length;
    const history = {
      historyId: `${task.auditTaskId}:history-${historyCount + 1}`,
      fromStatus: task.status,
      toStatus: nextStatus,
      operatorId: input.reviewerId ?? null,
      remark: reviewedTask.rejectReason,
      createdAt: now,
      action: input.result === 'approved' ? 'approve' as const : 'reject' as const,
      actorId: input.reviewerId ?? null,
      actorType: 'platform_admin' as const,
      reason: reviewedTask.rejectReason,
      source: 'admin' as const,
    };
    const log = {
      logId: `${task.auditTaskId}:log-${logCount + 1}`,
      operation:
        nextStatus === AuditStatus.Approved
          ? DisabilityCertificationLogOperations.Approve
          : DisabilityCertificationLogOperations.Reject,
      operatorId: input.reviewerId ?? null,
      remark: reviewedTask.rejectReason,
      createdAt: now,
      action: input.result === 'approved' ? 'approve' as const : 'reject' as const,
      actorId: input.reviewerId ?? null,
      actorType: 'platform_admin' as const,
      fromStatus: task.status,
      toStatus: nextStatus,
      reason: reviewedTask.rejectReason,
      source: 'admin' as const,
    };

    return this.repository.review(reviewedTask, history, log);
  }

  async getStatusHistory(auditTaskId: string) {
    await this.getById(auditTaskId);

    return this.repository.listStatusHistory(auditTaskId);
  }

  async getLogs(auditTaskId: string): Promise<DisabilityCertificationAuditLogsResult> {
    const task = await this.getById(auditTaskId);

    return {
      auditTaskId,
      applicant: {
        userId: task.applicant.userId,
        name: task.applicant.name,
        mobileMasked: task.applicant.mobileMasked,
        realName: task.applicant.realName,
      },
      logs: enrichLogsWithStatusTransitions(
        await this.repository.listOperationLogs(auditTaskId),
        await this.repository.listStatusHistory(auditTaskId),
      ),
    };
  }

  private normalizeStatus(status?: string): DisabilityCertificationAuditTask['status'] | undefined {
    if (!status) {
      return undefined;
    }

    if (
      status === AuditStatus.PlatformPending ||
      status === AuditStatus.Approved ||
      status === AuditStatus.Rejected
    ) {
      return status;
    }

    throw new DisabilityCertificationDomainError(
      DisabilityCertificationErrorCode.InvalidQuery,
      '残疾证审核状态仅支持 platform_pending/approved/rejected',
    );
  }

  private normalizeSubmission(input: SubmitDisabilityCertificationInput): SubmitDisabilityCertificationInput & {
    certificateNumber: string;
    materials: SubmitDisabilityCertificationInput['materials'];
  } {
    const disabilityType = input.disabilityType?.trim();
    const certificateNumber = input.certificateNumber?.trim() ?? '';

    if (!disabilityType) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidSubmission,
        '残疾类别必填',
      );
    }
    if (!Array.isArray(input.materials) || input.materials.length === 0) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidSubmission,
        '残疾证证明材料必填',
      );
    }

    const materials = input.materials.map((material) => {
      if (material.materialType !== 'certificate_front' && material.materialType !== 'certificate_back' && material.materialType !== 'supplementary') {
        throw new DisabilityCertificationDomainError(
          DisabilityCertificationErrorCode.InvalidSubmission,
          '残疾证材料槽位无效',
        );
      }
      const fileName = material.fileName?.trim();
      const fileUrl = material.fileUrl?.trim();
      if (!fileName || !fileUrl || !isSafePublicMaterialUrl(fileUrl)) {
        throw new DisabilityCertificationDomainError(
          DisabilityCertificationErrorCode.InvalidSubmission,
          '残疾证证明材料不合法',
        );
      }

      return {
        ...material,
        fileName,
        fileUrl,
      };
    });

    const frontCount = materials.filter((material) => material.materialType === 'certificate_front').length;
    const backCount = materials.filter((material) => material.materialType === 'certificate_back').length;
    const supplementaryCount = materials.filter((material) => material.materialType === 'supplementary').length;
    if (frontCount !== 1 || backCount !== 1 || supplementaryCount > 5) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidSubmission,
        '残疾证材料槽位数量无效',
      );
    }

    return {
      ...input,
      disabilityType,
      disabilityLevel: input.disabilityLevel?.trim() || undefined,
      certificateNumber,
      certificateValidFrom: input.certificateValidFrom ?? null,
      certificateValidTo: input.certificateValidTo ?? null,
      materials,
    };
  }

  private requireUserId(userId: string | undefined): string {
    const trimmed = userId?.trim();

    if (!trimmed) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidSubmission,
        '缺少小程序用户身份',
      );
    }

    return trimmed;
  }

}

function enrichLogsWithStatusTransitions(
  logs: DisabilityCertificationOperationLogEntry[],
  history: DisabilityCertificationStatusHistoryEntry[],
) {
  return logs.map((log) => {
    const transition = history.find((entry) => entry.createdAt === log.createdAt);

    return {
      ...log,
      action: log.action ?? toLogAction(log.operation),
      actorId: log.actorId ?? log.operatorId ?? null,
      actorType: log.actorType ?? toActorType(log.operation),
      fromStatus: log.fromStatus ?? transition?.fromStatus ?? null,
      toStatus: log.toStatus ?? transition?.toStatus,
      reason: log.reason ?? log.remark ?? transition?.remark ?? null,
      source: log.source ?? toLogSource(log.operation),
    };
  });
}

function toLogAction(operation: string) {
  if (operation === DisabilityCertificationLogOperations.Approve) {
    return 'approve';
  }
  if (operation === DisabilityCertificationLogOperations.Reject) {
    return 'reject';
  }

  return 'submit';
}

function toActorType(operation: string) {
  return operation === DisabilityCertificationLogOperations.Submit ? 'miniapp_user' : 'platform_admin';
}

function toLogSource(operation: string) {
  return operation === DisabilityCertificationLogOperations.Submit ? 'miniapp' : 'admin';
}

function maskCertificateNumber(certificateNumber: string): string {
  if (!certificateNumber) {
    return '';
  }

  if (certificateNumber.length <= 8) {
    return '********';
  }

  return `${certificateNumber.slice(0, 4)}********${certificateNumber.slice(-4)}`;
}

function maskMobile(mobile: string): string {
  return `${mobile.slice(0, 3)}****${mobile.slice(-4)}`;
}
