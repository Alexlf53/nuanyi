import { Inject, Injectable } from '@nestjs/common';
import { AuditStatus } from '@nuanyi/shared-kernel';
import {
  DISABILITY_CERTIFICATION_REVIEWABLE_STATUS,
  DisabilityCertificationAuditType,
  DisabilityCertificationAuditLogsResult,
  DisabilityCertificationAuditQuery,
  DisabilityCertificationAuditTask,
  DisabilityCertificationLogOperations,
  ReviewDisabilityCertificationAuditInput,
  SubmitDisabilityCertificationInput,
} from './disability-certification.contracts';
import {
  DisabilityCertificationDomainError,
  DisabilityCertificationErrorCode,
} from './disability-certification.errors';
import { DisabilityCertificationRepository } from './disability-certification.repository';

@Injectable()
export class DisabilityCertificationDomainService {
  constructor(
    @Inject(DisabilityCertificationRepository)
    private readonly repository: DisabilityCertificationRepository,
  ) {}

  list(query: DisabilityCertificationAuditQuery = {}): DisabilityCertificationAuditTask[] {
    const status = this.normalizeStatus(query.status);
    const keyword = query.keyword?.trim();

    return this.repository
      .list()
      .filter((task) => !status || task.status === status)
      .filter((task) => !keyword || this.matchesKeyword(task, keyword))
      .filter((task) => !query.submittedFrom || task.submittedAt >= query.submittedFrom)
      .filter((task) => !query.submittedTo || task.submittedAt <= query.submittedTo);
  }

  getById(auditTaskId: string): DisabilityCertificationAuditTask {
    const task = this.repository.findById(auditTaskId);

    if (!task) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.AuditTaskNotFound,
        '残疾证审核任务不存在',
      );
    }

    return task;
  }

  getCurrentByUserId(userId: string | undefined): DisabilityCertificationAuditTask | null {
    return this.repository.findLatestByUserId(this.requireUserId(userId));
  }

  submit(input: SubmitDisabilityCertificationInput): DisabilityCertificationAuditTask {
    const userId = this.requireUserId(input.userId);
    const current = this.repository.findLatestByUserId(userId);

    if (current && current.status !== AuditStatus.Rejected) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.SubmissionConflict,
        '仅未提交或审核驳回的残疾证认证可提交',
      );
    }

    const normalized = this.normalizeSubmission(input);
    const now = new Date().toISOString();
    const applicationId = current?.applicationId ?? this.repository.createApplicationId();
    const task: DisabilityCertificationAuditTask = {
      auditTaskId: current?.auditTaskId ?? this.repository.createAuditTaskId(),
      auditType: current?.auditType ?? DisabilityCertificationAuditType,
      applicationId,
      applicant: {
        userId,
        name: current?.applicant.name ?? `求职者${userId.slice(-4)}`,
        mobile: current?.applicant.mobile ?? '',
        mobileMasked: current?.applicant.mobileMasked ?? '',
        realName: current?.applicant.realName,
      },
      disabilityType: normalized.disabilityType,
      disabilityLevel: normalized.disabilityLevel,
      certificateNumber: normalized.certificateNumber,
      certificateNumberMasked: maskCertificateNumber(normalized.certificateNumber),
      certificateValidFrom: normalized.certificateValidFrom,
      certificateValidTo: normalized.certificateValidTo,
      materials: normalized.materials.map((material, index) => ({
        materialId: material.materialId ?? `${applicationId}-material-${index + 1}`,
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

    const saved = this.repository.save(task);
    this.repository.appendStatusHistoryForTask(saved.auditTaskId, {
      historyId: `${saved.auditTaskId}:history-${this.repository.listStatusHistory(saved.auditTaskId).length + 1}`,
      fromStatus: current?.status ?? null,
      toStatus: AuditStatus.PlatformPending,
      operatorId: userId,
      remark: '用户提交残疾证审核',
      createdAt: now,
    });
    this.repository.appendOperationLog(saved.auditTaskId, {
      logId: `${saved.auditTaskId}:log-${this.repository.listOperationLogs(saved.auditTaskId).length + 1}`,
      operation: DisabilityCertificationLogOperations.Submit,
      operatorId: userId,
      remark: null,
      createdAt: now,
    });

    return saved;
  }

  review(input: ReviewDisabilityCertificationAuditInput): DisabilityCertificationAuditTask {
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

    const task = this.getById(input.auditTaskId);
    if (task.status !== DISABILITY_CERTIFICATION_REVIEWABLE_STATUS) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.TerminalAuditTask,
        '仅待审核残疾证认证可审核',
      );
    }

    const now = new Date().toISOString();
    const nextStatus = input.result === 'approved' ? AuditStatus.Approved : AuditStatus.Rejected;
    const reviewedTask = this.repository.save({
      ...task,
      status: nextStatus,
      rejectReason: input.result === 'rejected' ? rejectReason ?? null : null,
      reviewedAt: now,
      latestUpdatedAt: now,
      reviewerId: input.reviewerId ?? null,
    });

    this.repository.appendStatusHistoryForTask(task.auditTaskId, {
      historyId: `${task.auditTaskId}:history-${this.repository.listStatusHistory(task.auditTaskId).length + 1}`,
      fromStatus: task.status,
      toStatus: nextStatus,
      operatorId: input.reviewerId ?? null,
      remark: reviewedTask.rejectReason,
      createdAt: now,
    });
    this.repository.appendOperationLog(task.auditTaskId, {
      logId: `${task.auditTaskId}:log-${this.repository.listOperationLogs(task.auditTaskId).length + 1}`,
      operation:
        nextStatus === AuditStatus.Approved
          ? DisabilityCertificationLogOperations.Approve
          : DisabilityCertificationLogOperations.Reject,
      operatorId: input.reviewerId ?? null,
      remark: reviewedTask.rejectReason,
      createdAt: now,
    });

    return reviewedTask;
  }

  getStatusHistory(auditTaskId: string) {
    this.getById(auditTaskId);

    return this.repository.listStatusHistory(auditTaskId);
  }

  getLogs(auditTaskId: string): DisabilityCertificationAuditLogsResult {
    const task = this.getById(auditTaskId);

    return {
      auditTaskId,
      applicant: {
        userId: task.applicant.userId,
        name: task.applicant.name,
        mobileMasked: task.applicant.mobileMasked,
        realName: task.applicant.realName,
      },
      logs: this.repository.listOperationLogs(auditTaskId),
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

  private normalizeSubmission(input: SubmitDisabilityCertificationInput): SubmitDisabilityCertificationInput {
    const disabilityType = input.disabilityType?.trim();
    const certificateNumber = input.certificateNumber?.trim();

    if (!disabilityType) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidSubmission,
        '残疾类别必填',
      );
    }
    if (!certificateNumber) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidSubmission,
        '证件编号必填',
      );
    }
    if (!Array.isArray(input.materials) || input.materials.length === 0) {
      throw new DisabilityCertificationDomainError(
        DisabilityCertificationErrorCode.InvalidSubmission,
        '残疾证证明材料必填',
      );
    }

    const materials = input.materials.map((material) => {
      const fileName = material.fileName?.trim();
      const fileUrl = material.fileUrl?.trim();
      if (!fileName || !fileUrl || !isSafeMaterialUrl(fileUrl)) {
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

  private matchesKeyword(task: DisabilityCertificationAuditTask, keyword: string): boolean {
    return [
      task.applicant.name,
      task.applicant.mobile,
      task.applicant.mobileMasked,
      task.applicant.realName,
      task.disabilityType,
      task.disabilityLevel,
      task.certificateNumber,
      task.certificateNumberMasked,
    ]
      .filter((value): value is string => Boolean(value))
      .some((value) => value.includes(keyword));
  }
}

function isSafeMaterialUrl(fileUrl: string): boolean {
  try {
    const url = new URL(fileUrl);

    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return false;
    }

    return !Array.from(url.searchParams.keys()).some((key) =>
      /signature|token|secret|object-?key/i.test(key),
    );
  } catch {
    return fileUrl.startsWith('/');
  }
}

function maskCertificateNumber(certificateNumber: string): string {
  if (certificateNumber.length <= 8) {
    return '********';
  }

  return `${certificateNumber.slice(0, 4)}********${certificateNumber.slice(-4)}`;
}
