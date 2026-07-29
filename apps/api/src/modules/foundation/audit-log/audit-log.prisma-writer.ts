import {
  AuditLogWriteEvent,
  AuditLogWriteEventEnvelope,
  AuditLogWriteResult,
  AuditLogWriterPort,
  createAuditLogWriteEventEnvelope,
  createAuditLogWriterDiagnostic,
} from './audit-log-writer';

type AuditLogTextFilter = { contains: string; mode: 'insensitive' };
type AuditLogWhereInput = {
  module?: string;
  result?: string;
  OR?: Array<{
    operatorName?: AuditLogTextFilter;
    module?: AuditLogTextFilter;
    actionLabel?: AuditLogTextFilter;
    targetObject?: AuditLogTextFilter;
  }>;
};
type AuditLogOrderByInput = { operatedAt?: 'asc' | 'desc'; id?: 'asc' | 'desc' };
type AuditLogCreateData = Omit<AuditLogPrismaRow, 'id'>;

export interface AuditLogPrismaDelegate {
  create(args: { data: AuditLogCreateData }): Promise<unknown>;
  findMany(args: { where?: AuditLogWhereInput; orderBy?: AuditLogOrderByInput[]; skip?: number; take?: number }): Promise<AuditLogPrismaRow[]>;
  count(args: { where?: AuditLogWhereInput }): Promise<number>;
}

export interface AuditLogPrismaClient {
  auditLog?: AuditLogPrismaDelegate;
}

export interface AuditLogPrismaRow {
  id?: string | number;
  category: string;
  schemaVersion: number;
  correlationIdPresent: boolean;
  actorKind: string | null;
  resourceKind: string | null;
  action: string | null;
  outcome: string | null;
  operatorName: string | null;
  module: string | null;
  actionLabel: string | null;
  targetObject: string | null;
  beforeStatus: string | null;
  afterStatus: string | null;
  result: string | null;
  operatedAt: Date;
}

export class PrismaAuditLogWriter implements AuditLogWriterPort {
  constructor(private readonly prisma: { auditLog: AuditLogPrismaDelegate }) {}

  getDiagnostic() {
    return createAuditLogWriterDiagnostic({
      configured: true,
      satisfiedEvidenceCounts: {
        authSessionActions: 1,
        auditReviewActions: 1,
        materialViewActions: 1,
        leadWriteActions: 1,
        enterpriseApplicationInterviewActions: 1,
      },
      blockerCounts: {
        foundationAuditLog: 0,
      },
      sinkConfigured: true,
      productionSinkConfigured: true,
      eventEnvelopeEvidence: true,
      actionCategoryCoverage: true,
      reason: 'Prisma audit-log writer is configured; productionReady remains false until rollout evidence is complete',
    });
  }

  async write(event: AuditLogWriteEvent): Promise<AuditLogWriteResult> {
    const envelope = createAuditLogWriteEventEnvelope(event);
    await this.prisma.auditLog.create({
      data: toPrismaCreateData(envelope),
    });

    return {
      accepted: true,
      degraded: false,
      reason: 'audit-log event persisted by Prisma writer',
    };
  }

  async listEnvelopes(): Promise<AuditLogWriteEventEnvelope[]> {
    const rows = await this.prisma.auditLog.findMany({
      orderBy: [{ operatedAt: 'asc' }, { id: 'asc' }],
      take: 200,
    });

    return rows.map(toEnvelope);
  }
  async listPage(input: { keyword?: string; module?: string; result?: string; page: number; pageSize: number }) {
    const where: AuditLogWhereInput = {
      ...(input.module ? { module: input.module } : {}),
      ...(input.result ? { result: input.result } : {}),
      ...(input.keyword ? {
        OR: [
          { operatorName: { contains: input.keyword, mode: 'insensitive' } },
          { module: { contains: input.keyword, mode: 'insensitive' } },
          { actionLabel: { contains: input.keyword, mode: 'insensitive' } },
          { targetObject: { contains: input.keyword, mode: 'insensitive' } },
        ],
      } : {}),
    };
    const [rows, total] = await Promise.all([this.prisma.auditLog.findMany({ where, orderBy: [{ operatedAt: 'desc' }, { id: 'desc' }], skip: (input.page - 1) * input.pageSize, take: input.pageSize }), this.prisma.auditLog.count({ where })]);
    return { items: rows.map(toEnvelope), total };
  }
}

export function createAuditLogWriterProvider(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): AuditLogWriterPort | null {
  const mode = env.NUNYI_API_AUDIT_LOG_WRITER?.trim().toLowerCase();

  if (mode === 'memory') {
    return null;
  }

  if (!env.DATABASE_URL?.trim()) {
    return null;
  }

  if (!isAuditLogPrismaClient(prisma)) {
    return null;
  }

  return new PrismaAuditLogWriter({ auditLog: prisma.auditLog });
}

function isAuditLogPrismaClient(value: unknown): value is { auditLog: AuditLogPrismaDelegate } {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const delegate = (value as AuditLogPrismaClient).auditLog;
  return Boolean(
    delegate &&
      typeof delegate.create === 'function' &&
      typeof delegate.findMany === 'function',
  );
}

function toPrismaCreateData(envelope: AuditLogWriteEventEnvelope) {
  return {
    category: envelope.category,
    schemaVersion: envelope.schemaVersion,
    correlationIdPresent: envelope.correlationIdPresent,
    actorKind: envelope.actorKind ?? null,
    resourceKind: envelope.resourceKind ?? null,
    action: envelope.action ?? null,
    outcome: envelope.outcome ?? null,
    operatorName: envelope.operatorName ?? null,
    module: envelope.module ?? null,
    actionLabel: envelope.actionLabel ?? null,
    targetObject: envelope.targetObject ?? null,
    beforeStatus: envelope.beforeStatus ?? null,
    afterStatus: envelope.afterStatus ?? null,
    result: envelope.result ?? null,
    operatedAt: new Date(envelope.operatedAt),
  };
}

function toEnvelope(row: AuditLogPrismaRow): AuditLogWriteEventEnvelope {
  return {
    category: row.category as AuditLogWriteEventEnvelope['category'],
    schemaVersion: 1,
    correlationIdPresent: row.correlationIdPresent,
    ...(row.actorKind ? { actorKind: row.actorKind as AuditLogWriteEventEnvelope['actorKind'] } : {}),
    ...(row.resourceKind ? { resourceKind: row.resourceKind as AuditLogWriteEventEnvelope['resourceKind'] } : {}),
    ...(row.action ? { action: row.action as AuditLogWriteEventEnvelope['action'] } : {}),
    ...(row.outcome ? { outcome: row.outcome as AuditLogWriteEventEnvelope['outcome'] } : {}),
    ...(row.operatorName ? { operatorName: row.operatorName } : {}),
    ...(row.module ? { module: row.module } : {}),
    ...(row.actionLabel ? { actionLabel: row.actionLabel } : {}),
    ...(row.targetObject ? { targetObject: row.targetObject } : {}),
    ...(row.beforeStatus !== null ? { beforeStatus: row.beforeStatus } : {}),
    ...(row.afterStatus !== null ? { afterStatus: row.afterStatus } : {}),
    ...(row.result ? { result: row.result } : {}),
    operatedAt: row.operatedAt.toISOString(),
    containsUserPrivacy: false,
    containsSessionRaw: false,
    containsBusinessPayload: false,
  };
}
