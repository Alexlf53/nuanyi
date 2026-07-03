import { Inject, Injectable } from '@nestjs/common';
import { AuditStatus } from '@nuanyi/shared-kernel';
import {
  DISABILITY_CERTIFICATION_REVIEWABLE_STATUS,
  DisabilityCertificationAuditLogsResult,
  DisabilityCertificationAuditQuery,
  DisabilityCertificationAuditTask,
  DisabilityCertificationLogOperations,
  ReviewDisabilityCertificationAuditInput,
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
