import {
  createResumeLeadReadRepositoryProviderFromUnknown,
  resolveResumeLeadPersistenceMode,
  ResumeLeadPersistenceMode,
  ResumeLeadPrismaReadRepositoryPort,
} from './resume-lead.prisma-read-repository';
import {
  createResumeLeadWriteRepositoryProviderFromUnknown,
  ResumeLeadPrismaWriteRepositoryPort,
} from './resume-lead.prisma-write-repository';

export const RESUME_LEAD_PERSISTENCE_DIAGNOSTIC = Symbol('RESUME_LEAD_PERSISTENCE_DIAGNOSTIC');

export type ResumeLeadPersistenceProvider = 'memory' | 'prisma';

export interface ResumeLeadPersistenceDiagnostic {
  mode: ResumeLeadPersistenceMode;
  databaseUrlConfigured: boolean;
  readProvider: ResumeLeadPersistenceProvider;
  writeProvider: ResumeLeadPersistenceProvider;
  readFallbackReason?: string;
  writeFallbackReason?: string;
}

export function createResumeLeadReadRepositoryProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): ResumeLeadPrismaReadRepositoryPort | null {
  const decision = resolveProviderDecision('read', prisma, env);

  return decision.provider === 'prisma'
    ? decision.repository as ResumeLeadPrismaReadRepositoryPort
    : null;
}

export function createResumeLeadWriteRepositoryProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): ResumeLeadPrismaWriteRepositoryPort | null {
  const decision = resolveProviderDecision('write', prisma, env);

  return decision.provider === 'prisma'
    ? decision.repository as ResumeLeadPrismaWriteRepositoryPort
    : null;
}

export function createResumeLeadPersistenceDiagnostic(input: {
  env?: Record<string, string | undefined>;
  readPrisma: unknown;
  writePrisma: unknown;
}): ResumeLeadPersistenceDiagnostic {
  const env = input.env ?? process.env;
  const readDecision = resolveProviderDecision('read', input.readPrisma, env);
  const writeDecision = resolveProviderDecision('write', input.writePrisma, env);

  return {
    mode: resolveResumeLeadPersistenceMode(env),
    databaseUrlConfigured: isDatabaseUrlConfigured(env),
    readProvider: readDecision.provider,
    writeProvider: writeDecision.provider,
    ...(readDecision.reason ? { readFallbackReason: readDecision.reason } : {}),
    ...(writeDecision.reason ? { writeFallbackReason: writeDecision.reason } : {}),
  };
}

function resolveProviderDecision(
  kind: 'read' | 'write',
  prisma: unknown,
  env: Record<string, string | undefined>,
): {
  provider: ResumeLeadPersistenceProvider;
  reason?: string;
  repository?: ResumeLeadPrismaReadRepositoryPort | ResumeLeadPrismaWriteRepositoryPort;
} {
  const mode = resolveResumeLeadPersistenceMode(env);

  if (mode === 'memory') {
    return {
      provider: 'memory',
      reason: 'persistence mode forces memory',
    };
  }

  if (!isDatabaseUrlConfigured(env)) {
    if (mode === 'prisma') {
      throw new Error('DATABASE_URL is required when NUNYI_API_PERSISTENCE_MODE=prisma');
    }

    return {
      provider: 'memory',
      reason: 'DATABASE_URL is not configured',
    };
  }

  const repository = kind === 'read'
    ? createResumeLeadReadRepositoryProviderFromUnknown(prisma)
    : createResumeLeadWriteRepositoryProviderFromUnknown(prisma);

  if (repository) {
    return {
      provider: 'prisma',
      repository,
    };
  }

  const reason = `${kind} Prisma delegates are incomplete`;

  if (mode === 'prisma') {
    throw new Error(reason);
  }

  return {
    provider: 'memory',
    reason,
  };
}

function isDatabaseUrlConfigured(env: Record<string, string | undefined>): boolean {
  return Boolean(env.DATABASE_URL?.trim());
}
