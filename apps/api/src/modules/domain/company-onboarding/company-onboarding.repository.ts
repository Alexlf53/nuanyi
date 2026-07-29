import { Injectable } from '@nestjs/common';
import {
  CompanyOnboardingAuditHistoryEntry,
  CompanyOnboardingAdminListQuery,
  CompanyOnboardingAuditTaskCounts,
  CompanyOnboardingAdminListResult,
  CompanyOnboardingAuditTask,
  CompanyOnboardingAuthStatus,
  CompanyOnboardingLogOperations,
  CompanyOnboardingOperationLogEntry
} from './company-onboarding.contracts';

@Injectable()
export class CompanyOnboardingRepository {
  private readonly auditTasks = new Map<string, CompanyOnboardingAuditTask>();
  private readonly latestAuditTaskIdByCompanyId = new Map<string, string>();
  private readonly latestAuditTaskIdByUniqueKey = new Map<string, string>();
  private readonly auditHistories = new Map<string, CompanyOnboardingAuditHistoryEntry[]>();
  private readonly operationLogs = new Map<string, CompanyOnboardingOperationLogEntry[]>();
  private latestAuditTaskId: string | null = null;
  private sequence = 1;

  // 当前入驻审核联调用内存态打通三端闭环；生产化前必须迁到 Prisma 事务、真实 session/RBAC 与文件归属校验。
  async savePending(task: Omit<CompanyOnboardingAuditTask, 'auditTaskId'>): Promise<CompanyOnboardingAuditTask> {
    const previous = this.findLatestByCompanyId(task.company.companyId);
    const auditTaskId = previous?.auditTaskId ?? `company-onboarding-audit-${this.sequence}`;
    if (!previous) {
      this.sequence += 1;
    }

    const savedTask: CompanyOnboardingAuditTask = {
      ...task,
      auditTaskId
    };

    if (previous && previous.uniqueKey !== savedTask.uniqueKey) {
      this.latestAuditTaskIdByUniqueKey.delete(previous.uniqueKey);
    }
    this.auditTasks.set(auditTaskId, savedTask);
    this.latestAuditTaskIdByCompanyId.set(savedTask.company.companyId, auditTaskId);
    this.latestAuditTaskIdByUniqueKey.set(savedTask.uniqueKey, auditTaskId);
    this.latestAuditTaskId = auditTaskId;
    this.appendAuditHistory({
      auditTaskId,
      uniqueKey: savedTask.uniqueKey,
      operation: CompanyOnboardingLogOperations.Submit,
      fromStatus: previous?.status ?? null,
      toStatus: savedTask.status,
      operatorId: savedTask.company.companyId,
      reason: null,
      createdAt: savedTask.submittedAt
    });
    this.appendOperationLog({
      auditTaskId,
      action: 'submit',
      operatorId: savedTask.company.companyId,
      createdAt: savedTask.submittedAt
    });

    return savedTask;
  }

  findLatestForDemoOnly(): CompanyOnboardingAuditTask | null {
    return this.latestAuditTaskId ? (this.auditTasks.get(this.latestAuditTaskId) ?? null) : null;
  }

  findLatestByCompanyId(companyId: string): CompanyOnboardingAuditTask | null {
    const auditTaskId = this.latestAuditTaskIdByCompanyId.get(companyId);

    return auditTaskId ? (this.auditTasks.get(auditTaskId) ?? null) : null;
  }

  // Compatibility wrapper for the current dev fixture. This is not a tenant-aware lookup.
  findLatest(): CompanyOnboardingAuditTask | null {
    return this.findLatestForDemoOnly();
  }

  findById(auditTaskId: string): CompanyOnboardingAuditTask | null {
    return this.auditTasks.get(auditTaskId) ?? null;
  }

  findLatestByUniqueKey(uniqueKey: string): CompanyOnboardingAuditTask | null {
    const auditTaskId = this.latestAuditTaskIdByUniqueKey.get(uniqueKey);

    return auditTaskId ? (this.auditTasks.get(auditTaskId) ?? null) : null;
  }

  listByStatus(status?: CompanyOnboardingAuthStatus): CompanyOnboardingAuditTask[] {
    return Array.from(this.latestAuditTaskIdByUniqueKey.values())
      .map((auditTaskId) => this.auditTasks.get(auditTaskId))
      .filter((task): task is CompanyOnboardingAuditTask => Boolean(task))
      .filter((task) => !status || task.status === status)
      .sort((left, right) => {
        const updatedAtOrder = right.latestUpdatedAt.localeCompare(left.latestUpdatedAt);

        return updatedAtOrder === 0 ? right.auditTaskId.localeCompare(left.auditTaskId) : updatedAtOrder;
      });
  }

  async listForAdmin(query: CompanyOnboardingAdminListQuery): Promise<CompanyOnboardingAdminListResult> {
    const baseItems = this.listByStatus().filter((task) => matchesAdminListQuery(task, { ...query, status: undefined }));
    const filteredItems = query.status
      ? baseItems.filter((task) => task.status === query.status)
      : baseItems;

    return {
      items: filteredItems
        .slice((query.page - 1) * query.pageSize, query.page * query.pageSize)
        .map((task) => ({
          task,
          auditHistoryCount: this.countAuditHistory(task.auditTaskId),
          operationLogCount: this.countOperationLogs(task.auditTaskId),
        })),
      totalItems: filteredItems.length,
      statusCounts: countStatuses(baseItems),
    };
  }

  countByStatus(status: CompanyOnboardingAuthStatus): number {
    return this.listByStatus(status).length;
  }

  async saveReview(task: CompanyOnboardingAuditTask): Promise<CompanyOnboardingAuditTask> {
    this.auditTasks.set(task.auditTaskId, task);
    // 审核结果会被企业端当前查询和平台当前态列表同时读取，必须同步公司维度和唯一键维度当前索引，避免两端状态漂移。
    this.latestAuditTaskIdByCompanyId.set(task.company.companyId, task.auditTaskId);
    this.latestAuditTaskIdByUniqueKey.set(task.uniqueKey, task.auditTaskId);
    this.latestAuditTaskId = task.auditTaskId;

    return task;
  }

  async findByIdRuntime(auditTaskId: string): Promise<CompanyOnboardingAuditTask | null> {
    return this.findById(auditTaskId);
  }

  async findLatestByUniqueKeyRuntime(uniqueKey: string): Promise<CompanyOnboardingAuditTask | null> {
    return this.findLatestByUniqueKey(uniqueKey);
  }

  async getAuditTaskCountsRuntime(auditTaskId: string): Promise<CompanyOnboardingAuditTaskCounts> {
    return {
      auditHistoryCount: this.countAuditHistory(auditTaskId),
      operationLogCount: this.countOperationLogs(auditTaskId),
    };
  }

  async listAuditHistoryByUniqueKeyRuntime(uniqueKey: string): Promise<CompanyOnboardingAuditHistoryEntry[]> {
    return this.listAuditHistoryByUniqueKey(uniqueKey);
  }

  async listAuditHistoryByAuditTaskIdRuntime(auditTaskId: string): Promise<CompanyOnboardingAuditHistoryEntry[]> {
    return this.listAuditHistoryByAuditTaskId(auditTaskId);
  }

  async saveReviewRuntime(
    task: CompanyOnboardingAuditTask,
    auditHistory: CompanyOnboardingAuditHistoryEntry,
    operationLog: CompanyOnboardingOperationLogEntry,
  ): Promise<CompanyOnboardingAuditTask> {
    this.appendAuditHistory(auditHistory);
    this.appendOperationLog(operationLog);
    return this.saveReview(task);
  }

  appendAuditHistory(entry: CompanyOnboardingAuditHistoryEntry): void {
    const entries = this.auditHistories.get(entry.auditTaskId) ?? [];
    entries.push(entry);
    this.auditHistories.set(entry.auditTaskId, entries);
  }

  appendOperationLog(entry: CompanyOnboardingOperationLogEntry): void {
    const entries = this.operationLogs.get(entry.auditTaskId) ?? [];
    entries.push(entry);
    this.operationLogs.set(entry.auditTaskId, entries);
  }

  countAuditHistory(auditTaskId: string): number {
    return this.auditHistories.get(auditTaskId)?.length ?? 0;
  }

  countOperationLogs(auditTaskId: string): number {
    return this.operationLogs.get(auditTaskId)?.length ?? 0;
  }

  listAuditHistoryByUniqueKey(uniqueKey: string): CompanyOnboardingAuditHistoryEntry[] {
    return Array.from(this.auditHistories.values())
      .flat()
      .filter((entry) => entry.uniqueKey === uniqueKey)
      .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
  }

  listAuditHistoryByAuditTaskId(auditTaskId: string): CompanyOnboardingAuditHistoryEntry[] {
    return this.auditHistories.get(auditTaskId) ?? [];
  }
}

function matchesAdminListQuery(
  task: CompanyOnboardingAuditTask,
  query: Omit<CompanyOnboardingAdminListQuery, 'page' | 'pageSize'>,
): boolean {
  if (query.status && task.status !== query.status) return false;
  if (query.submittedAtFrom && task.submittedAt < query.submittedAtFrom) return false;
  if (query.submittedAtTo && task.submittedAt > query.submittedAtTo) return false;
  if (!query.keyword) return true;

  const keyword = query.keyword.toLocaleLowerCase();
  return [
    task.company.companyName,
    task.company.companyShortName,
    task.company.unifiedSocialCreditCode,
    task.company.adminMobile,
    task.company.recruitmentContactName,
    task.company.recruitmentContactMobile,
  ].some((value) => value?.toLocaleLowerCase().includes(keyword));
}

function countStatuses(
  tasks: CompanyOnboardingAuditTask[],
): Record<CompanyOnboardingAuthStatus, number> {
  const counts: Record<CompanyOnboardingAuthStatus, number> = {
    third_party_pending: 0,
    third_party_failed: 0,
    platform_pending: 0,
    approved: 0,
    rejected: 0,
  };
  for (const task of tasks) counts[task.status] += 1;
  return counts;
}
