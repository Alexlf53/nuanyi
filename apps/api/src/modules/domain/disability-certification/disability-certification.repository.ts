import { Injectable } from '@nestjs/common';
import { AuditStatus } from '@nuanyi/shared-kernel';
import {
  DisabilityCertificationAuditTask,
  DisabilityCertificationAuditType,
  DisabilityCertificationLogOperations,
  DisabilityCertificationOperationLogEntry,
  DisabilityCertificationStatusHistoryEntry,
} from './disability-certification.contracts';

export const DISABILITY_CERTIFICATION_REPOSITORY = Symbol('DISABILITY_CERTIFICATION_REPOSITORY');

export interface DisabilityCertificationRepositoryPort {
  list(): Promise<DisabilityCertificationAuditTask[]>;
  findById(auditTaskId: string): Promise<DisabilityCertificationAuditTask | null>;
  findLatestByUserId(userId: string): Promise<DisabilityCertificationAuditTask | null>;
  submit(
    task: DisabilityCertificationAuditTask,
    history: DisabilityCertificationStatusHistoryEntry,
    log: DisabilityCertificationOperationLogEntry,
  ): Promise<DisabilityCertificationAuditTask>;
  review(
    task: DisabilityCertificationAuditTask,
    history: DisabilityCertificationStatusHistoryEntry,
    log: DisabilityCertificationOperationLogEntry,
  ): Promise<DisabilityCertificationAuditTask>;
  listStatusHistory(auditTaskId: string): Promise<DisabilityCertificationStatusHistoryEntry[]>;
  listOperationLogs(auditTaskId: string): Promise<DisabilityCertificationOperationLogEntry[]>;
  createAuditTaskId(): string;
  createApplicationId(): string;
}

@Injectable()
export class DisabilityCertificationRepository implements DisabilityCertificationRepositoryPort {
  private readonly auditTasks = new Map<string, DisabilityCertificationAuditTask>();
  private readonly statusHistories = new Map<string, DisabilityCertificationStatusHistoryEntry[]>();
  private readonly operationLogs = new Map<string, DisabilityCertificationOperationLogEntry[]>();

  constructor() {
    this.seedDemoRecords();
  }

  async list(): Promise<DisabilityCertificationAuditTask[]> {
    return Array.from(this.auditTasks.values()).sort((left, right) => {
      const updatedAtOrder = right.latestUpdatedAt.localeCompare(left.latestUpdatedAt);

      return updatedAtOrder === 0 ? right.auditTaskId.localeCompare(left.auditTaskId) : updatedAtOrder;
    });
  }

  async findById(auditTaskId: string): Promise<DisabilityCertificationAuditTask | null> {
    return this.auditTasks.get(auditTaskId) ?? null;
  }

  async findLatestByUserId(userId: string): Promise<DisabilityCertificationAuditTask | null> {
    return (
      (await this.list()).find((task) => task.applicant.userId === userId) ?? null
    );
  }

  async submit(
    task: DisabilityCertificationAuditTask,
    history: DisabilityCertificationStatusHistoryEntry,
    log: DisabilityCertificationOperationLogEntry,
  ): Promise<DisabilityCertificationAuditTask> {
    this.auditTasks.set(task.auditTaskId, task);
    this.appendStatusHistoryForTask(task.auditTaskId, history);
    this.appendOperationLog(task.auditTaskId, log);

    return task;
  }

  async review(
    task: DisabilityCertificationAuditTask,
    history: DisabilityCertificationStatusHistoryEntry,
    log: DisabilityCertificationOperationLogEntry,
  ): Promise<DisabilityCertificationAuditTask> {
    this.auditTasks.set(task.auditTaskId, task);
    this.appendStatusHistoryForTask(task.auditTaskId, history);
    this.appendOperationLog(task.auditTaskId, log);

    return task;
  }

  private appendStatusHistoryForTask(auditTaskId: string, entry: DisabilityCertificationStatusHistoryEntry): void {
    const entries = this.statusHistories.get(auditTaskId) ?? [];
    entries.push(entry);
    this.statusHistories.set(auditTaskId, entries);
  }

  async listStatusHistory(auditTaskId: string): Promise<DisabilityCertificationStatusHistoryEntry[]> {
    return [...(this.statusHistories.get(auditTaskId) ?? [])].sort((left, right) =>
      left.createdAt.localeCompare(right.createdAt),
    );
  }

  private appendOperationLog(auditTaskId: string, entry: DisabilityCertificationOperationLogEntry): void {
    const entries = this.operationLogs.get(auditTaskId) ?? [];
    entries.push(entry);
    this.operationLogs.set(auditTaskId, entries);
  }

  createAuditTaskId(): string {
    return `disability-certification-audit-${this.auditTasks.size + 1}`;
  }

  createApplicationId(): string {
    return `disability-certification-${this.auditTasks.size + 1}`;
  }

  async listOperationLogs(auditTaskId: string): Promise<DisabilityCertificationOperationLogEntry[]> {
    return [...(this.operationLogs.get(auditTaskId) ?? [])].sort((left, right) =>
      left.createdAt.localeCompare(right.createdAt),
    );
  }

  private seedDemoRecords(): void {
    const pending = this.createSeedTask({
      auditTaskId: 'disability-certification-audit-1',
      applicationId: 'disability-certification-1',
      userId: 'user-disability-1',
      name: '林小暖',
      mobile: '13812345678',
      disabilityType: '肢体残疾',
      disabilityLevel: '三级',
      certificateNumber: '330106199001011234',
      status: AuditStatus.PlatformPending,
      submittedAt: '2026-07-03T09:00:00.000Z',
      reviewedAt: null,
      reviewerId: null,
      rejectReason: null,
    });
    const approved = this.createSeedTask({
      auditTaskId: 'disability-certification-audit-2',
      applicationId: 'disability-certification-2',
      userId: 'user-disability-2',
      name: '周小益',
      mobile: '13900001111',
      disabilityType: '听力残疾',
      disabilityLevel: '四级',
      certificateNumber: '330106199002022345',
      status: AuditStatus.Approved,
      submittedAt: '2026-07-02T09:00:00.000Z',
      reviewedAt: '2026-07-02T11:00:00.000Z',
      reviewerId: 'admin-demo-1',
      rejectReason: null,
    });

    this.auditTasks.set(pending.auditTaskId, pending);
    this.auditTasks.set(approved.auditTaskId, approved);
    this.seedSubmitHistory(pending);
    this.seedSubmitHistory(approved);
    this.appendStatusHistoryForTask(approved.auditTaskId, {
      historyId: `${approved.auditTaskId}:history-review`,
      fromStatus: AuditStatus.PlatformPending,
      toStatus: AuditStatus.Approved,
      operatorId: approved.reviewerId,
      remark: null,
      createdAt: approved.reviewedAt ?? approved.latestUpdatedAt,
      action: 'approve',
      actorId: approved.reviewerId,
      actorType: 'platform_admin',
      reason: null,
      source: 'admin',
    });
    this.appendOperationLog(approved.auditTaskId, {
      logId: `${approved.auditTaskId}:log-review`,
      operation: DisabilityCertificationLogOperations.Approve,
      operatorId: approved.reviewerId,
      remark: null,
      createdAt: approved.reviewedAt ?? approved.latestUpdatedAt,
      action: 'approve',
      actorId: approved.reviewerId,
      actorType: 'platform_admin',
      fromStatus: AuditStatus.PlatformPending,
      toStatus: AuditStatus.Approved,
      reason: null,
      source: 'admin',
    });
  }

  private seedSubmitHistory(task: DisabilityCertificationAuditTask): void {
    this.appendStatusHistoryForTask(task.auditTaskId, {
      historyId: `${task.auditTaskId}:history-submit`,
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      operatorId: task.applicant.userId,
      remark: '用户提交残疾证审核',
      createdAt: task.submittedAt,
      action: 'submit',
      actorId: task.applicant.userId,
      actorType: 'miniapp_user',
      reason: null,
      source: 'miniapp',
    });
    this.appendOperationLog(task.auditTaskId, {
      logId: `${task.auditTaskId}:log-submit`,
      operation: DisabilityCertificationLogOperations.Submit,
      operatorId: task.applicant.userId,
      remark: null,
      createdAt: task.submittedAt,
      action: 'submit',
      actorId: task.applicant.userId,
      actorType: 'miniapp_user',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      reason: null,
      source: 'miniapp',
    });
  }

  private createSeedTask(input: {
    auditTaskId: string;
    applicationId: string;
    userId: string;
    name: string;
    mobile: string;
    disabilityType: string;
    disabilityLevel: string;
    certificateNumber: string;
    status: DisabilityCertificationAuditTask['status'];
    submittedAt: string;
    reviewedAt: string | null;
    reviewerId: string | null;
    rejectReason: string | null;
  }): DisabilityCertificationAuditTask {
    return {
      auditTaskId: input.auditTaskId,
      auditType: DisabilityCertificationAuditType,
      applicationId: input.applicationId,
      applicant: {
        userId: input.userId,
        name: input.name,
        mobile: input.mobile,
        mobileMasked: maskMobile(input.mobile),
        realName: input.name,
      },
      disabilityType: input.disabilityType,
      disabilityLevel: input.disabilityLevel,
      certificateNumber: input.certificateNumber,
      certificateNumberMasked: maskCertificateNumber(input.certificateNumber),
      certificateValidFrom: '2026-01-01',
      certificateValidTo: '2031-01-01',
      materials: [
        {
          materialId: `${input.applicationId}-material-1`,
          fileName: 'disability-certificate.png',
          fileUrl: `https://assets.example.com/${input.applicationId}/disability-certificate.png`,
          mimeType: 'image/png',
          fileSize: 1024,
          uploadedAt: input.submittedAt,
        },
      ],
      status: input.status,
      rejectReason: input.rejectReason,
      submittedAt: input.submittedAt,
      reviewedAt: input.reviewedAt,
      latestUpdatedAt: input.reviewedAt ?? input.submittedAt,
      reviewerId: input.reviewerId,
      riskResult: null,
    };
  }
}

function maskMobile(mobile: string): string {
  return mobile.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
}

function maskCertificateNumber(certificateNumber: string): string {
  if (certificateNumber.length <= 8) {
    return '********';
  }

  return `${certificateNumber.slice(0, 4)}********${certificateNumber.slice(-4)}`;
}
