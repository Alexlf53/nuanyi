import { Injectable } from '@nestjs/common';
import { AuditType, JobStatus } from '@nuanyi/shared-kernel';
import {
  JobPostingAuditHistoryEntry,
  JobPostingAuditTask,
  JobPostingRecord,
  JobPostingRepositoryPort,
} from './job-posting.contracts';

@Injectable()
export class JobPostingRepository implements JobPostingRepositoryPort {
  private readonly jobs = new Map<string, JobPostingRecord>();
  private readonly auditTaskIdByJobId = new Map<string, string>();
  private readonly jobIdByAuditTaskId = new Map<string, string>();
  private readonly auditHistories = new Map<string, JobPostingAuditHistoryEntry[]>();
  private jobSequence = 1;
  private groupSequence = 1;
  private auditSequence = 1;

  // 当前职位流用于 API 纵向联调；生产化前必须替换为 Prisma 事务、真实 session/RBAC 与文件归属校验。
  save(job: Omit<JobPostingRecord, 'jobId' | 'jobGroupId'>): JobPostingRecord {
    const saved: JobPostingRecord = {
      ...job,
      jobId: `job-${this.jobSequence}`,
      jobGroupId: `job-group-${this.groupSequence}`,
    };
    this.jobSequence += 1;
    this.groupSequence += 1;
    this.jobs.set(saved.jobId, saved);

    return saved;
  }

  update(job: JobPostingRecord): JobPostingRecord {
    this.jobs.set(job.jobId, job);
    return job;
  }

  createAuditTask(job: JobPostingRecord): JobPostingRecord {
    const auditTaskId = `job-posting-audit-${this.auditSequence}`;
    this.auditSequence += 1;
    const updated: JobPostingRecord = {
      ...job,
      auditTaskId,
      auditType: AuditType.JobPosting,
    };
    this.jobs.set(updated.jobId, updated);
    this.auditTaskIdByJobId.set(updated.jobId, auditTaskId);
    this.jobIdByAuditTaskId.set(auditTaskId, updated.jobId);

    return updated;
  }

  findById(jobId: string): JobPostingRecord | null {
    return this.jobs.get(jobId) ?? null;
  }

  findByAuditTaskId(auditTaskId: string): JobPostingRecord | null {
    const jobId = this.jobIdByAuditTaskId.get(auditTaskId);

    return jobId ? (this.jobs.get(jobId) ?? null) : null;
  }

  findCurrentByAuditTaskId(auditTaskId: string): JobPostingRecord | null {
    const job = this.findByAuditTaskId(auditTaskId);

    return job?.auditTaskId === auditTaskId ? job : null;
  }

  listByCompany(companyId: string): JobPostingRecord[] {
    return Array.from(this.jobs.values())
      .filter((job) => job.companyId === companyId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  listPublished(): JobPostingRecord[] {
    return Array.from(this.jobs.values())
      .filter((job) => job.status === JobStatus.Approved || job.status === JobStatus.Published)
      .sort((left, right) =>
        (right.publishedAt ?? right.latestUpdatedAt ?? right.updatedAt).localeCompare(
          left.publishedAt ?? left.latestUpdatedAt ?? left.updatedAt,
        ),
      );
  }

  listAuditTasks(status?: JobStatus): JobPostingAuditTask[] {
    return Array.from(this.jobs.values())
      .filter((job) => Boolean(job.auditTaskId))
      .filter((job) => !status || job.status === status)
      .map((job) => this.toAuditTask(job))
      .sort((left, right) => right.latestUpdatedAt.localeCompare(left.latestUpdatedAt));
  }

  appendAuditHistory(entry: JobPostingAuditHistoryEntry): void {
    const entries = this.auditHistories.get(entry.auditTaskId) ?? [];
    entries.push(entry);
    this.auditHistories.set(entry.auditTaskId, entries);
  }

  listAuditHistory(auditTaskId: string): JobPostingAuditHistoryEntry[] {
    return [...(this.auditHistories.get(auditTaskId) ?? [])].sort((left, right) =>
      left.time.localeCompare(right.time),
    );
  }

  listAuditHistoryByJobId(jobId: string): JobPostingAuditHistoryEntry[] {
    return Array.from(this.auditHistories.values())
      .flat()
      .filter((entry) => entry.jobId === jobId)
      .sort((left, right) => left.time.localeCompare(right.time));
  }

  delete(jobId: string): void {
    const auditTaskId = this.auditTaskIdByJobId.get(jobId);
    this.jobs.delete(jobId);
    this.auditTaskIdByJobId.delete(jobId);

    if (auditTaskId) {
      this.jobIdByAuditTaskId.delete(auditTaskId);
    }
  }

  private toAuditTask(job: JobPostingRecord): JobPostingAuditTask {
    return {
      auditTaskId: job.auditTaskId ?? '',
      auditType: AuditType.JobPosting,
      jobId: job.jobId,
      jobGroupId: job.jobGroupId,
      companyId: job.companyId,
      companyName: job.companyName,
      title: job.title,
      salaryMode: job.salaryMode,
      salaryRange: job.salaryRange,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      salaryMonths: job.salaryMonths,
      status: job.status as JobPostingAuditTask['status'],
      submittedAt: job.submittedAt ?? job.updatedAt,
      latestUpdatedAt: job.latestUpdatedAt,
      reviewedAt: job.reviewedAt,
      rejectReason: job.rejectReason,
    };
  }
}
