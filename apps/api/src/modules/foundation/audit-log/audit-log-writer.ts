export const AUDIT_LOG_WRITER = Symbol('AUDIT_LOG_WRITER');
export const AUDIT_LOG_WRITER_DIAGNOSTIC = Symbol('AUDIT_LOG_WRITER_DIAGNOSTIC');

export interface AuditLogPreflightCounts {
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
  exposesUserPrivacy: false;
  exposesSessionRaw: false;
  exposesBusinessPayload: false;
  reason: string;
}

export interface AuditLogWriteEvent {
  category: keyof AuditLogPreflightCounts;
}

export interface AuditLogWriteEventEnvelope {
  category: keyof AuditLogPreflightCounts;
  schemaVersion: 1;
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
}

export function createAuditLogWriterDiagnostic(
  input: Partial<AuditLogWriterDiagnostic> = {},
): AuditLogWriterDiagnostic {
  return {
    configured: input.configured ?? false,
    productionReady: false,
    requiredEvidenceCounts: input.requiredEvidenceCounts ?? {
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    satisfiedEvidenceCounts: input.satisfiedEvidenceCounts ?? {
      auditReviewActions: 0,
      materialViewActions: 0,
      leadWriteActions: 0,
      enterpriseApplicationInterviewActions: 0,
    },
    blockerCounts: input.blockerCounts ?? {
      foundationAuditLog: 1,
    },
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
      eventEnvelopeSchema: 1,
      actionCategoryCoverage: Number(Object.values(diagnostic.requiredEvidenceCounts).every((count) => count === 1)),
      productionWriter: Number(diagnostic.configured),
      safeErrorShape: 1,
    },
    blockerCounts: diagnostic.blockerCounts,
    reason: 'audit-log delta has a safe event envelope and action categories; production writer remains unconfigured',
  };
}
