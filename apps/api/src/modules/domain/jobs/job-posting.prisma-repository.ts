import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import {
  JobPostingAuditHistoryEntry,
  JobPostingAuditTask,
  JobPostingRecord,
  JobPostingRepositoryPort,
} from './job-posting.contracts';

@Injectable()
export class PrismaJobPostingRepository implements JobPostingRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  // 持久化 provider 下一刀再接入事务；本骨架只固定 port 对 Prisma 模型的替换边界。
  save(job: Omit<JobPostingRecord, 'jobId' | 'jobGroupId'>): JobPostingRecord {
    return this.notWired(job);
  }

  update(job: JobPostingRecord): JobPostingRecord {
    return this.notWired(job);
  }

  createAuditTask(job: JobPostingRecord): JobPostingRecord {
    return this.notWired(job);
  }

  findById(jobId: string): JobPostingRecord | null {
    return this.notWired(jobId);
  }

  findByAuditTaskId(auditTaskId: string): JobPostingRecord | null {
    return this.notWired(auditTaskId);
  }

  listByCompany(companyId: string): JobPostingRecord[] {
    return this.notWired(companyId);
  }

  listAuditTasks(status?: string): JobPostingAuditTask[] {
    return this.notWired(status);
  }

  appendAuditHistory(entry: JobPostingAuditHistoryEntry): void {
    this.notWired(entry);
  }

  listAuditHistory(auditTaskId: string): JobPostingAuditHistoryEntry[] {
    return this.notWired(auditTaskId);
  }

  private notWired<T>(input: unknown): T {
    void input;
    void this.prisma;
    throw new Error('PrismaJobPostingRepository is not wired in JOB-API-PRISMA-SCHEMA-01');
  }
}
