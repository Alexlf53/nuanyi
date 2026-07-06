export type AdminAuditLogEvidenceSeamInput = {
  evidenceId?: string | null;
  safeActorLabel?: string | null;
  safeOperationLabel?: string | null;
  safeSummary?: string | null;
  safeTimeLabel?: string | null;
};

export type AdminAuditLogEvidenceViewModel = {
  evidenceId: string | null;
  safeActorLabel: string | null;
  safeOperationLabel: string | null;
  safeSummary: string | null;
  safeTimeLabel: string | null;
};

export type AdminDataScopeActionSeamInput = {
  canAct?: boolean;
  canReadScopedRecords?: boolean;
  disabledReason?: string | null;
  safeMessage?: string | null;
  scopeLabel?: string | null;
};

export type AdminDataScopeActionViewModel = {
  canAct: boolean;
  canReadScopedRecords: boolean;
  disabledReason: string | null;
  safeMessage: string | null;
  scopeLabel: string | null;
};

export const ADMIN_AUDIT_LOG_EVIDENCE_VIEW_MODEL_DEFAULT =
  'audit_log_evidence_absent_safe_display_only' as const;

export const ADMIN_DATASCOPE_ACTION_VIEW_MODEL_DEFAULT =
  'datascope_absent_keep_current_ui_behavior' as const;

export const ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX = [
  {
    route: '/audit/company-onboarding',
    auditLogInput: 'auditLogEvidence -> AdminAuditLogEvidenceViewModel',
    dataScopeInput: 'dataScope/reviewerScope/actionScope -> AdminDataScopeActionViewModel',
    pageContract: 'page consumes canApproveCompany/canRejectCompany/disabledReason/safeMessage only',
  },
  {
    route: '/audit/job-postings',
    auditLogInput: 'auditLogEvidence -> AdminAuditLogEvidenceViewModel',
    dataScopeInput: 'dataScope/reviewerScope/actionScope -> AdminDataScopeActionViewModel',
    pageContract: 'page consumes canApproveJob/canRejectJob/disabledReason/safeMessage only',
  },
  {
    route: '/audit/disability-certifications',
    auditLogInput: 'auditLogEvidence -> AdminAuditLogEvidenceViewModel',
    dataScopeInput: 'dataScope/reviewerScope/actionScope -> AdminDataScopeActionViewModel',
    pageContract: 'page consumes review action state/disabledReason/safeMessage only',
  },
  {
    route: '/leads',
    auditLogInput: 'auditLogEvidence -> AdminAuditLogEvidenceViewModel',
    dataScopeInput: 'dataScope/reviewerScope/actionScope -> AdminDataScopeActionViewModel',
    pageContract: 'page consumes action result/action matrix/disabledReason/safeMessage only',
  },
] as const;

export function buildAdminAuditLogEvidenceViewModel(
  input?: AdminAuditLogEvidenceSeamInput | null,
): AdminAuditLogEvidenceViewModel {
  return {
    evidenceId: input?.evidenceId ?? null,
    safeActorLabel: input?.safeActorLabel ?? null,
    safeOperationLabel: input?.safeOperationLabel ?? null,
    safeSummary: input?.safeSummary ?? null,
    safeTimeLabel: input?.safeTimeLabel ?? null,
  };
}

export function buildAdminDataScopeActionViewModel(
  input?: AdminDataScopeActionSeamInput | null,
): AdminDataScopeActionViewModel {
  return {
    canAct: input?.canAct ?? true,
    canReadScopedRecords: input?.canReadScopedRecords ?? true,
    disabledReason: input?.disabledReason ?? null,
    safeMessage: input?.safeMessage ?? null,
    scopeLabel: input?.scopeLabel ?? null,
  };
}
