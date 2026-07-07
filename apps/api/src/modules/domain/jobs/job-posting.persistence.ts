import { JobPostingRepository } from './job-posting.repository';
import {
  createJobPostingPrismaRepositoryProviderFromUnknown,
  JobPostingPrismaRepositoryPort,
} from './job-posting.prisma-repository';

export const JOB_POSTING_PERSISTENCE_DIAGNOSTIC = Symbol('JOB_POSTING_PERSISTENCE_DIAGNOSTIC');

export type JobPostingPersistenceMode = 'auto' | 'memory' | 'prisma';

export interface JobPostingPersistenceDiagnostic {
  mode: JobPostingPersistenceMode;
  databaseUrlConfigured: boolean;
  runtimeProvider: 'memory';
  prismaSeamProvider: 'none' | 'prisma';
  productionReady: false;
  reason?: string;
}

export interface JobPostingPersistenceDecision {
  runtimeRepository: JobPostingRepository;
  prismaRepository: JobPostingPrismaRepositoryPort | null;
  diagnostic: JobPostingPersistenceDiagnostic;
}

export function createJobPostingPersistenceDecision(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): JobPostingPersistenceDecision {
  const mode = resolveJobPostingPersistenceMode(env);
  const runtimeRepository = new JobPostingRepository();

  if (mode === 'memory') {
    return createMemoryDecision(runtimeRepository, mode, isDatabaseUrlConfigured(env), 'persistence mode forces memory');
  }

  if (!isDatabaseUrlConfigured(env)) {
    if (mode === 'prisma') {
      throw new Error('DATABASE_URL is required when NUNYI_API_PERSISTENCE_MODE=prisma');
    }

    return createMemoryDecision(runtimeRepository, mode, false, 'DATABASE_URL is not configured');
  }

  const prismaRepository = createJobPostingPrismaRepositoryProviderFromUnknown(prisma);
  if (prismaRepository) {
    return {
      runtimeRepository,
      prismaRepository,
      diagnostic: {
        mode,
        databaseUrlConfigured: true,
        runtimeProvider: 'memory',
        prismaSeamProvider: 'prisma',
        productionReady: false,
        reason: 'Prisma repository seam is available; synchronous job runtime still uses memory until async UOW cutover',
      },
    };
  }

  if (mode === 'prisma') {
    throw new Error('Job posting Prisma delegates are incomplete');
  }

  return createMemoryDecision(runtimeRepository, mode, true, 'Job posting Prisma delegates are incomplete');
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
  const mode = env.NUNYI_API_PERSISTENCE_MODE?.trim().toLowerCase();

  if (!mode || mode === 'auto') {
    return 'auto';
  }
  if (mode === 'memory' || mode === 'prisma') {
    return mode;
  }

  throw new Error(`Unsupported NUNYI_API_PERSISTENCE_MODE: ${mode}`);
}

function createMemoryDecision(
  runtimeRepository: JobPostingRepository,
  mode: JobPostingPersistenceMode,
  databaseUrlConfigured: boolean,
  reason: string,
): JobPostingPersistenceDecision {
  return {
    runtimeRepository,
    prismaRepository: null,
    diagnostic: {
      mode,
      databaseUrlConfigured,
      runtimeProvider: 'memory',
      prismaSeamProvider: 'none',
      productionReady: false,
      reason,
    },
  };
}

function isDatabaseUrlConfigured(env: Record<string, string | undefined>): boolean {
  return Boolean(env.DATABASE_URL?.trim());
}
