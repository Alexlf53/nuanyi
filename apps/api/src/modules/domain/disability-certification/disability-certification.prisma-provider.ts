import { DISABILITY_CERTIFICATION_PRISMA_REPOSITORY, DisabilityCertificationPrismaRepository } from './disability-certification.prisma-repository';
import { PrismaDisabilityCertificationApplicationRowLike } from './disability-certification.prisma-mapper';
import {
  DisabilityCertificationRepository,
} from './disability-certification.repository';
import type { DisabilityCertificationRepositoryPort } from './disability-certification.repository';

export interface DisabilityCertificationPrismaTransaction {
  disabilityCertificationApplication: {
    create(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike>;
    update(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike>;
    upsert(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike>;
  };
  disabilityCertificationMaterial: {
    createMany(args: Record<string, unknown>): Promise<unknown>;
    deleteMany(args: Record<string, unknown>): Promise<unknown>;
    findFirst?(args: Record<string, unknown>): Promise<{
      id: string;
      fileUrl: string;
      application: {
        auditTaskId: string;
        userId: string;
      };
    } | null>;
  };
  file?: {
    upsert(args: Record<string, unknown>): Promise<unknown>;
  };
  disabilityCertificationStatusHistory: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
  disabilityCertificationOperationLog: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
  disabledMemberProfile: {
    upsert(args: Record<string, unknown>): Promise<unknown>;
  };
}

export interface DisabilityCertificationPrismaClient extends DisabilityCertificationPrismaTransaction {
  disabilityCertificationApplication: DisabilityCertificationPrismaTransaction['disabilityCertificationApplication'] & {
    count(args: Record<string, unknown>): Promise<number>;
    findMany(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike[]>;
    findFirst(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike | null>;
  };
  $transaction<T>(callback: (tx: DisabilityCertificationPrismaTransaction) => Promise<T>): Promise<T>;
}

export interface DisabilityCertificationProviderDecision {
  provider: 'memory' | 'prisma';
  token: typeof DISABILITY_CERTIFICATION_PRISMA_REPOSITORY | typeof DisabilityCertificationRepository;
  repository: DisabilityCertificationRepositoryPort;
  reason?: string;
}

export function createDisabilityCertificationPrismaRepositoryProvider(
  prisma: DisabilityCertificationPrismaClient | undefined,
): DisabilityCertificationRepositoryPort | null {
  return prisma ? new DisabilityCertificationPrismaRepository(prisma) : null;
}

export function createDisabilityCertificationRepositoryProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): DisabilityCertificationProviderDecision {
  const mode = resolveDisabilityCertificationPersistenceMode(env);

  if (mode === 'memory') {
    return {
      provider: 'memory',
      token: DisabilityCertificationRepository,
      repository: new DisabilityCertificationRepository(),
      reason: 'persistence mode forces memory',
    };
  }

  if (!env.DATABASE_URL?.trim()) {
    if (mode === 'prisma') {
      throw new Error('DATABASE_URL is required when NUNYI_API_PERSISTENCE_MODE=prisma');
    }

    return {
      provider: 'memory',
      token: DisabilityCertificationRepository,
      repository: new DisabilityCertificationRepository(),
      reason: 'DATABASE_URL is not configured',
    };
  }

  const prismaRepository = createDisabilityCertificationPrismaRepositoryProviderFromUnknown(prisma);
  if (prismaRepository) {
    return {
      provider: 'prisma',
      token: DISABILITY_CERTIFICATION_PRISMA_REPOSITORY,
      repository: prismaRepository,
    };
  }

  if (mode === 'prisma') {
    throw new Error('Disability certification Prisma delegates are incomplete');
  }

  return {
    provider: 'memory',
    token: DisabilityCertificationRepository,
    repository: new DisabilityCertificationRepository(),
    reason: 'Disability certification Prisma delegates are incomplete',
  };
}

export function createDisabilityCertificationPrismaRepositoryProviderFromUnknown(
  prisma: unknown,
): DisabilityCertificationRepositoryPort | null {
  if (!isDisabilityCertificationPrismaClient(prisma)) {
    return null;
  }

  return new DisabilityCertificationPrismaRepository(prisma);
}

export function resolveDisabilityCertificationPersistenceMode(
  env: Record<string, string | undefined>,
): 'auto' | 'memory' | 'prisma' {
  const mode = env.NUNYI_API_PERSISTENCE_MODE?.trim();

  if (!mode || mode === 'auto') {
    return 'auto';
  }
  if (mode === 'memory' || mode === 'prisma') {
    return mode;
  }

  throw new Error(`Unsupported NUNYI_API_PERSISTENCE_MODE: ${mode}`);
}

function isDisabilityCertificationPrismaClient(
  prisma: unknown,
): prisma is DisabilityCertificationPrismaClient {
  const candidate = prisma as Partial<DisabilityCertificationPrismaClient> | undefined;

  return Boolean(
    candidate &&
      typeof candidate.$transaction === 'function' &&
      candidate.disabilityCertificationApplication &&
      typeof candidate.disabilityCertificationApplication.count === 'function' &&
      typeof candidate.disabilityCertificationApplication.findMany === 'function' &&
      typeof candidate.disabilityCertificationApplication.findFirst === 'function' &&
      typeof candidate.disabilityCertificationApplication.upsert === 'function' &&
      typeof candidate.disabilityCertificationApplication.update === 'function' &&
      candidate.disabilityCertificationMaterial &&
      typeof candidate.disabilityCertificationMaterial.deleteMany === 'function' &&
      typeof candidate.disabilityCertificationMaterial.createMany === 'function' &&
      typeof candidate.disabilityCertificationMaterial.findFirst === 'function' &&
      candidate.file &&
      typeof candidate.file.upsert === 'function' &&
      candidate.disabilityCertificationStatusHistory &&
      typeof candidate.disabilityCertificationStatusHistory.create === 'function' &&
      candidate.disabilityCertificationOperationLog &&
      typeof candidate.disabilityCertificationOperationLog.create === 'function' &&
      candidate.disabledMemberProfile &&
      typeof candidate.disabledMemberProfile.upsert === 'function',
  );
}
