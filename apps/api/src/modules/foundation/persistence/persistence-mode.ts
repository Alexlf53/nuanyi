export type PersistenceMode = 'auto' | 'memory' | 'prisma';

export interface PersistenceEnvironment {
  NUNYI_API_PERSISTENCE_MODE?: string;
  DATABASE_URL?: string;
}

export function resolvePersistenceMode(env: PersistenceEnvironment = process.env): PersistenceMode {
  const raw = env.NUNYI_API_PERSISTENCE_MODE?.trim().toLowerCase();
  if (!raw || raw === 'auto') return 'auto';
  if (raw === 'memory' || raw === 'prisma') return raw;
  throw new Error(`Unsupported NUNYI_API_PERSISTENCE_MODE: ${raw}`);
}

export function isPersistenceDatabaseConfigured(env: PersistenceEnvironment = process.env): boolean {
  return Boolean(env.DATABASE_URL?.trim());
}
