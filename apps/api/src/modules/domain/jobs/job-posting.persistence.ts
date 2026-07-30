import { JobPostingRepository } from './job-posting.repository';
import {
  createJobPostingPrismaRepositoryProviderFromUnknown,
  JobPostingPrismaRepositoryPort,
} from './job-posting.prisma-repository';
import {
  JobPostingAuditHistoryEntry,
  JobPostingAuditTask,
  JobPostingRecord,
  JobPostingRepositoryPort,
  PublishedJobPageInput,
} from './job-posting.contracts';
import { JobPostingDomainError, JobPostingErrorCode } from './job-posting.errors';
import { isPersistenceDatabaseConfigured, resolvePersistenceMode } from '../../foundation/persistence/persistence-mode';
import { JobStatus } from '@nuanyi/shared-kernel';

export const JOB_POSTING_PERSISTENCE_DIAGNOSTIC = Symbol('JOB_POSTING_PERSISTENCE_DIAGNOSTIC');

export type JobPostingPersistenceMode = 'auto' | 'memory' | 'prisma';
export type JobPostingRuntimeProvider = 'memory' | 'prisma' | 'unavailable';

export interface JobPostingPersistenceDiagnostic {
  mode: JobPostingPersistenceMode;
  databaseUrlConfigured: boolean;
  runtimeProvider: JobPostingRuntimeProvider;
  prismaSeamProvider: 'none' | 'prisma';
  availability: 'available' | 'unavailable';
  productionReady: false;
  reason?: string;
}

export interface JobPostingPersistenceDecision {
  runtimeRepository: JobPostingRepositoryPort;
  prismaRepository: JobPostingPrismaRepositoryPort | null;
  diagnostic: JobPostingPersistenceDiagnostic;
}

export function createJobPostingPersistenceDecision(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): JobPostingPersistenceDecision {
  const mode = resolveJobPostingPersistenceMode(env);
  const databaseUrlConfigured = isPersistenceDatabaseConfigured(env);

  if (mode === 'memory') {
    if (env.NODE_ENV !== 'test') {
      return createUnavailableDecision(mode, databaseUrlConfigured, '内存职位存储仅允许测试环境显式启用');
    }
    return {
      runtimeRepository: new JobPostingRepository(),
      prismaRepository: null,
      diagnostic: {
        mode,
        databaseUrlConfigured,
        runtimeProvider: 'memory',
        prismaSeamProvider: 'none',
        availability: 'available',
        productionReady: false,
        reason: '测试环境显式启用内存职位存储',
      },
    };
  }

  if (!databaseUrlConfigured) {
    return createUnavailableDecision(mode, false, '职位持久化需要 DATABASE_URL');
  }

  const prismaRepository = createJobPostingPrismaRepositoryProviderFromUnknown(prisma);
  if (!prismaRepository) {
    return createUnavailableDecision(mode, true, '职位持久化 Prisma 委托不可用');
  }

  return {
    runtimeRepository: new JobPostingRepository(),
    prismaRepository,
    diagnostic: {
      mode,
      databaseUrlConfigured: true,
      runtimeProvider: 'prisma',
      prismaSeamProvider: 'prisma',
      availability: 'available',
      productionReady: false,
      reason: 'Prisma 职位持久化已启用',
    },
  };
}

export function createJobPostingPrismaRepositoryProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): JobPostingPrismaRepositoryPort | null {
  return createJobPostingPersistenceDecision(prisma, env).prismaRepository;
}

export function createJobPostingPersistenceDiagnostic(input: {
  prisma: unknown;
  env?: Record<string, string | undefined>;
}): JobPostingPersistenceDiagnostic {
  return createJobPostingPersistenceDecision(input.prisma, input.env ?? process.env).diagnostic;
}

export function resolveJobPostingPersistenceMode(
  env: Record<string, string | undefined> = process.env,
): JobPostingPersistenceMode {
  return resolvePersistenceMode(env);
}

function createUnavailableDecision(
  mode: JobPostingPersistenceMode,
  databaseUrlConfigured: boolean,
  reason: string,
): JobPostingPersistenceDecision {
  return {
    runtimeRepository: new UnavailableJobPostingRepository(reason),
    prismaRepository: null,
    diagnostic: {
      mode,
      databaseUrlConfigured,
      runtimeProvider: 'unavailable',
      prismaSeamProvider: 'none',
      availability: 'unavailable',
      productionReady: false,
      reason,
    },
  };
}

class UnavailableJobPostingRepository implements JobPostingRepositoryPort {
  constructor(private readonly reason: string) {}

  save(job: Omit<JobPostingRecord, 'jobId' | 'jobGroupId'>): JobPostingRecord {
    void job;
    return this.unavailable();
  }

  update(job: JobPostingRecord): JobPostingRecord {
    void job;
    return this.unavailable();
  }

  createAuditTask(job: JobPostingRecord): JobPostingRecord {
    void job;
    return this.unavailable();
  }

  findById(jobId: string): JobPostingRecord | null {
    void jobId;
    return this.unavailable();
  }

  findByAuditTaskId(auditTaskId: string): JobPostingRecord | null {
    void auditTaskId;
    return this.unavailable();
  }

  findCurrentByAuditTaskId(auditTaskId: string): JobPostingRecord | null {
    void auditTaskId;
    return this.unavailable();
  }

  listByCompany(companyId: string): JobPostingRecord[] {
    void companyId;
    return this.unavailable();
  }

  listPublished(): JobPostingRecord[] {
    return this.unavailable();
  }

  listPublishedPage(input: PublishedJobPageInput): { items: JobPostingRecord[]; total: number } {
    void input;
    return this.unavailable();
  }

  listAuditTasks(status?: JobStatus): JobPostingAuditTask[] {
    void status;
    return this.unavailable();
  }

  appendAuditHistory(entry: JobPostingAuditHistoryEntry): void {
    void entry;
    this.unavailable();
  }

  listAuditHistory(auditTaskId: string): JobPostingAuditHistoryEntry[] {
    void auditTaskId;
    return this.unavailable();
  }

  listAuditHistoryByJobId(jobId: string): JobPostingAuditHistoryEntry[] {
    void jobId;
    return this.unavailable();
  }

  delete(jobId: string): void {
    void jobId;
    this.unavailable();
  }

  private unavailable(): never {
    throw new JobPostingDomainError(JobPostingErrorCode.PersistenceUnavailable, this.reason);
  }
}
