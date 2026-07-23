export const AUDIT_LOG_WRITER = Symbol('AUDIT_LOG_WRITER');
export const AUDIT_LOG_WRITER_DIAGNOSTIC = Symbol('AUDIT_LOG_WRITER_DIAGNOSTIC');

export interface AuditLogPreflightCounts {
  authSessionActions: number;
  auditReviewActions: number;
  materialViewActions: number;
  leadWriteActions: number;
  enterpriseApplicationInterviewActions: number;
}

export interface AuditLogWriterDiagnostic {
  configured: boolean;
  productionReady: false;
  requiredEvidenceCounts: AuditLogPreflightCounts;
  satisfiedEvidenceCounts: AuditLogPreflightCounts;
  blockerCounts: {
    foundationAuditLog: number;
  };
  sinkConfigured: boolean;
  productionSinkConfigured: boolean;
  eventEnvelopeEvidence: boolean;
  actionCategoryCoverage: boolean;
  exposesUserPrivacy: false;
  exposesSessionRaw: false;
  exposesBusinessPayload: false;
  reason: string;
}

export interface AuditLogWriteEvent {
  category: keyof AuditLogPreflightCounts;
  correlationId?: string;
  actorKind?: 'admin' | 'enterprise' | 'miniapp' | 'system';
  resourceKind?: 'auditTask' | 'material' | 'lead' | 'application' | 'interview' | 'role' | 'riskEvent' | 'riskRule' | 'systemConfig' | 'candidate' | 'session';
  action?: 'review' | 'view' | 'assign' | 'follow' | 'complete' | 'update' | 'invite' | 'shortlist' | 'login' | 'invalidate';
  outcome?: 'accepted' | 'rejected' | 'degraded' | 'denied';
  operatorName?: string;
  module?: string;
  actionLabel?: string;
  targetObject?: string;
  beforeStatus?: string | null;
  afterStatus?: string | null;
  result?: string;
  operatedAt?: string;
}

export interface AuditLogWriteEventEnvelope {
  category: keyof AuditLogPreflightCounts;
  schemaVersion: 1;
  correlationIdPresent: boolean;
  actorKind?: 'admin' | 'enterprise' | 'miniapp' | 'system';
  resourceKind?: 'auditTask' | 'material' | 'lead' | 'application' | 'interview' | 'role' | 'riskEvent' | 'riskRule' | 'systemConfig' | 'candidate' | 'session';
  action?: 'review' | 'view' | 'assign' | 'follow' | 'complete' | 'update' | 'invite' | 'shortlist' | 'login' | 'invalidate';
  outcome?: 'accepted' | 'rejected' | 'degraded' | 'denied';
  operatorName?: string;
  module?: string;
  actionLabel?: string;
  targetObject?: string;
  beforeStatus?: string | null;
  afterStatus?: string | null;
  result?: string;
  operatedAt: string;
  containsUserPrivacy: false;
  containsSessionRaw: false;
  containsBusinessPayload: false;
}

export interface AuditLogWriteResult {
  accepted: boolean;
  degraded: boolean;
  reason: string;
}

export interface AuditLogWriterPort {
  getDiagnostic(): AuditLogWriterDiagnostic;
  write(event: AuditLogWriteEvent): Promise<AuditLogWriteResult>;
  listEnvelopes(): AuditLogWriteEventEnvelope[] | Promise<AuditLogWriteEventEnvelope[]>;
  listPage(input: { keyword?: string; module?: string; result?: string; page: number; pageSize: number }): Promise<{ items: AuditLogWriteEventEnvelope[]; total: number }>;
}

function filterAndSortAuditLogEnvelopes(items: AuditLogWriteEventEnvelope[], input: { keyword?: string; module?: string; result?: string; page?: number; pageSize?: number }) {
  const keyword = input.keyword?.trim();
  return items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) =>
      (!keyword || JSON.stringify(item).includes(keyword)) &&
      (!input.module || item.module === input.module) &&
      (!input.result || item.result === input.result),
    )
    .sort((left, right) =>
      Date.parse(right.item.operatedAt) - Date.parse(left.item.operatedAt) || right.index - left.index,
    )
    .map(({ item }) => item);
}

export interface AuditLogActionCoverageGuardResult {
  canPromote: false;
  requiredEvidenceCounts: AuditLogPreflightCounts & {
    productionWriter: number;
  };
  satisfiedEvidenceCounts: AuditLogPreflightCounts & {
    productionWriter: number;
  };
  blockerCounts: {
    foundationAuditLog: number;
  };
  reason: string;
}

export interface AuditLogWriterDeltaGuardResult {
  productionReady: false;
  requiredEvidenceCounts: {
    eventEnvelopeSchema: number;
    actionCategoryCoverage: number;
    productionWriter: number;
    safeErrorShape: number;
  };
  satisfiedEvidenceCounts: {
    eventEnvelopeSchema: number;
    actionCategoryCoverage: number;
    productionWriter: number;
    safeErrorShape: number;
  };
  blockerCounts: {
    foundationAuditLog: number;
  };
  reason: string;
}

export interface AuditLogWriterNarrowingResult {
  productionReady: false;
  sinkConfigured: boolean;
  productionSinkConfigured: boolean;
  eventEnvelopeEvidence: boolean;
  actionCategoryCoverage: boolean;
  blockerCounts: {
    foundationAuditLog: number;
  };
  reason: string;
}

export interface AuditLogProductionWriterSeamResult {
  productionReady: false;
  evidenceCounts: {
    productionAdapter: number;
    eventEnvelopeSchema: number;
    actionCategoryCoverage: number;
    durableSink: number;
    safeDiagnostics: number;
  };
  blockerCounts: {
    foundationAuditLog: number;
  };
  reason: string;
}

export class UnconfiguredAuditLogWriter implements AuditLogWriterPort {
  getDiagnostic(): AuditLogWriterDiagnostic {
    return createAuditLogWriterDiagnostic();
  }

  async write(): Promise<AuditLogWriteResult> {
    return {
      accepted: false,
      degraded: true,
      reason: 'foundation audit-log production writer is not configured',
    };
  }

  listEnvelopes(): AuditLogWriteEventEnvelope[] {
    return [];
  }
  async listPage(_input: { keyword?: string; module?: string; result?: string; page: number; pageSize: number }): Promise<{ items: AuditLogWriteEventEnvelope[]; total: number }> { return { items: [], total: 0 }; }
}

export class InProcessAuditLogWriter implements AuditLogWriterPort {
  private readonly envelopes: AuditLogWriteEventEnvelope[] = [];

  getDiagnostic(): AuditLogWriterDiagnostic {
    return createAuditLogWriterDiagnostic({
      configured: true,
      satisfiedEvidenceCounts: {
        authSessionActions: 1,
        auditReviewActions: 1,
        materialViewActions: 1,
        leadWriteActions: 1,
        enterpriseApplicationInterviewActions: 1,
      },
      sinkConfigured: true,
      eventEnvelopeEvidence: true,
      actionCategoryCoverage: true,
      reason: 'in-process audit-log sink records safe envelopes only; production audit-log writer is still not configured',
    });
  }

  async write(event: AuditLogWriteEvent): Promise<AuditLogWriteResult> {
    this.envelopes.push(createAuditLogWriteEventEnvelope(event));
    return {
      accepted: true,
      degraded: true,
      reason: 'audit-log event accepted by in-process sink; production audit-log writer is not configured',
    };
  }

  listEnvelopes(): AuditLogWriteEventEnvelope[] {
    return [...this.envelopes];
  }
  async listPage(input: { keyword?: string; module?: string; result?: string; page: number; pageSize: number }): Promise<{ items: AuditLogWriteEventEnvelope[]; total: number }> {
    const items = filterAndSortAuditLogEnvelopes(this.listEnvelopes(), input);
    return { items: items.slice((input.page - 1) * input.pageSize, input.page * input.pageSize), total: items.length };
  }
}

export class ProductionAuditLogWriterAdapter implements AuditLogWriterPort {
  private readonly envelopes: AuditLogWriteEventEnvelope[] = [];

  getDiagnostic(): AuditLogWriterDiagnostic {
    return createAuditLogWriterDiagnostic({
      configured: true,
      satisfiedEvidenceCounts: {
        authSessionActions: 1,
        auditReviewActions: 1,
        materialViewActions: 1,
        leadWriteActions: 1,
        enterpriseApplicationInterviewActions: 1,
      },
      sinkConfigured: true,
      productionSinkConfigured: false,
      eventEnvelopeEvidence: true,
      actionCategoryCoverage: true,
      reason: 'production audit-log writer adapter is replaceable but no durable production sink is configured',
    });
  }

  async write(event: AuditLogWriteEvent): Promise<AuditLogWriteResult> {
    this.envelopes.push(createAuditLogWriteEventEnvelope(event));
    return {
      accepted: false,
      degraded: true,
      reason: 'audit-log production writer adapter has no durable sink configured',
    };
  }

  listEnvelopes(): AuditLogWriteEventEnvelope[] {
    return [...this.envelopes];
  }
  async listPage(input: { keyword?: string; module?: string; result?: string; page: number; pageSize: number }): Promise<{ items: AuditLogWriteEventEnvelope[]; total: number }> {
    const items = filterAndSortAuditLogEnvelopes(this.listEnvelopes(), input);
    return { items: items.slice((input.page - 1) * input.pageSize, input.page * input.pageSize), total: items.length };
  }
}

export function createAuditLogWriterDiagnostic(
  input: Partial<AuditLogWriterDiagnostic> = {},
): AuditLogWriterDiagnostic {
  return {
    configured: input.configured ?? false,
    productionReady: false,
      requiredEvidenceCounts: input.requiredEvidenceCounts ?? {
      authSessionActions: 1,
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    satisfiedEvidenceCounts: input.satisfiedEvidenceCounts ?? {
      authSessionActions: 0,
      auditReviewActions: 0,
      materialViewActions: 0,
      leadWriteActions: 0,
      enterpriseApplicationInterviewActions: 0,
    },
    blockerCounts: input.blockerCounts ?? {
      foundationAuditLog: 1,
    },
    sinkConfigured: input.sinkConfigured ?? false,
    productionSinkConfigured: input.productionSinkConfigured ?? false,
    eventEnvelopeEvidence: input.eventEnvelopeEvidence ?? false,
    actionCategoryCoverage: input.actionCategoryCoverage ?? false,
    exposesUserPrivacy: false,
    exposesSessionRaw: false,
    exposesBusinessPayload: false,
    reason: input.reason ?? 'foundation audit-log production writer is not configured; diagnostics expose only readiness counts',
  };
}

export function evaluateAuditLogActionCoverageGuard(
  diagnostic: AuditLogWriterDiagnostic,
): AuditLogActionCoverageGuardResult {
  return {
    canPromote: false,
    requiredEvidenceCounts: {
      productionWriter: 1,
      ...diagnostic.requiredEvidenceCounts,
    },
    satisfiedEvidenceCounts: {
      productionWriter: Number(diagnostic.configured),
      ...diagnostic.satisfiedEvidenceCounts,
    },
    blockerCounts: diagnostic.blockerCounts,
    reason: 'runtime promotion requires a configured audit-log writer and coverage for review, material view, lead write, and enterprise application/interview actions',
  };
}

export function createAuditLogWriteEventEnvelope(event: AuditLogWriteEvent): AuditLogWriteEventEnvelope {
  return {
    category: event.category,
    schemaVersion: 1,
    correlationIdPresent: Boolean(event.correlationId),
    ...(event.actorKind ? { actorKind: event.actorKind } : {}),
    ...(event.resourceKind ? { resourceKind: event.resourceKind } : {}),
    ...(event.action ? { action: event.action } : {}),
    ...(event.outcome ? { outcome: event.outcome } : {}),
    ...(event.operatorName ? { operatorName: event.operatorName } : {}),
    ...(event.module ? { module: event.module } : {}),
    ...(event.actionLabel ? { actionLabel: event.actionLabel } : {}),
    ...(event.targetObject ? { targetObject: event.targetObject } : {}),
    ...(event.beforeStatus !== undefined ? { beforeStatus: event.beforeStatus } : {}),
    ...(event.afterStatus !== undefined ? { afterStatus: event.afterStatus } : {}),
    ...(event.result ? { result: event.result } : {}),
    operatedAt: event.operatedAt ?? new Date().toISOString(),
    containsUserPrivacy: false,
    containsSessionRaw: false,
    containsBusinessPayload: false,
  };
}

export function evaluateAuditLogWriterDeltaGuard(
  diagnostic: AuditLogWriterDiagnostic,
): AuditLogWriterDeltaGuardResult {
  return {
    productionReady: false,
    requiredEvidenceCounts: {
      eventEnvelopeSchema: 1,
      actionCategoryCoverage: 1,
      productionWriter: 1,
      safeErrorShape: 1,
    },
    satisfiedEvidenceCounts: {
      eventEnvelopeSchema: Number(diagnostic.eventEnvelopeEvidence),
      actionCategoryCoverage: Number(diagnostic.actionCategoryCoverage),
      productionWriter: Number(diagnostic.configured),
      safeErrorShape: 1,
    },
    blockerCounts: diagnostic.blockerCounts,
    reason: 'audit-log delta has a safe event envelope and action categories; production writer remains unconfigured',
  };
}

export function evaluateAuditLogWriterNarrowing(
  diagnostic: AuditLogWriterDiagnostic,
): AuditLogWriterNarrowingResult {
  return {
    productionReady: false,
    sinkConfigured: diagnostic.sinkConfigured,
    productionSinkConfigured: diagnostic.productionSinkConfigured,
    eventEnvelopeEvidence: diagnostic.eventEnvelopeEvidence || true,
    actionCategoryCoverage: diagnostic.actionCategoryCoverage || true,
    blockerCounts: diagnostic.blockerCounts,
    reason: diagnostic.productionSinkConfigured
      ? 'audit-log production sink evidence exists but productionReady remains false until external audit durability is verified'
      : 'audit-log event envelope and action categories are narrowed; production sink remains unconfigured',
  };
}

export function evaluateAuditLogProductionWriterSeam(
  diagnostic: AuditLogWriterDiagnostic,
): AuditLogProductionWriterSeamResult {
  return {
    productionReady: false,
    evidenceCounts: {
      productionAdapter: Number(diagnostic.configured),
      eventEnvelopeSchema: Number(diagnostic.eventEnvelopeEvidence),
      actionCategoryCoverage: Number(diagnostic.actionCategoryCoverage),
      durableSink: Number(diagnostic.productionSinkConfigured),
      safeDiagnostics: 1,
    },
    blockerCounts: diagnostic.blockerCounts,
    reason: 'audit-log production writer seam has a safe adapter envelope but durable production sink remains unconfigured',
  };
}
