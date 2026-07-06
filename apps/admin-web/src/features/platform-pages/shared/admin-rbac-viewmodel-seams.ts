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

export type AdminActionResultSeamInput = {
  actionExecuted?: boolean;
  auditEvidenceSummary?: string | null;
  disabledReason?: string | null;
  refreshNeeded?: boolean;
  safeMessage?: string | null;
};

export type AdminActionResultViewModel = {
  actionExecuted: boolean;
  auditEvidenceSummary: string | null;
  disabledReason: string | null;
  refreshNeeded: boolean;
  safeMessage: string | null;
};

export type AdminRealActionResultSeamInput = AdminActionResultSeamInput;

export type AdminRealActionResultViewModel = AdminActionResultViewModel;

export const ADMIN_AUDIT_LOG_EVIDENCE_VIEW_MODEL_DEFAULT =
  'audit_log_evidence_absent_safe_display_only' as const;

export const ADMIN_DATASCOPE_ACTION_VIEW_MODEL_DEFAULT =
  'datascope_absent_keep_current_ui_behavior' as const;

export const ADMIN_ACTION_RESULT_VIEW_MODEL_DEFAULT =
  'action_result_absent_no_success_no_refresh' as const;

export const ADMIN_REAL_ACTION_RESULT_VIEW_MODEL_DEFAULT =
  'real_action_result_absent_no_success_no_refresh_no_audit_evidence' as const;

export const ADMIN_RBAC_VIEW_MODEL_SEAM_MATRIX = [
  {
    route: '/audit/company-onboarding',
    auditLogInput: 'auditLogEvidence -> AdminAuditLogEvidenceViewModel',
    dataScopeInput: 'dataScope/reviewerScope/actionScope -> AdminDataScopeActionViewModel',
    actionResultInput: 'action result -> AdminActionResultViewModel',
    pageContract: 'page consumes canApproveCompany/canRejectCompany/actionExecuted/disabledReason/safeMessage/refreshNeeded/auditEvidenceSummary only',
  },
  {
    route: '/audit/job-postings',
    auditLogInput: 'auditLogEvidence -> AdminAuditLogEvidenceViewModel',
    dataScopeInput: 'dataScope/reviewerScope/actionScope -> AdminDataScopeActionViewModel',
    actionResultInput: 'action result -> AdminActionResultViewModel',
    pageContract: 'page consumes canApproveJob/canRejectJob/actionExecuted/disabledReason/safeMessage/refreshNeeded/auditEvidenceSummary only',
  },
  {
    route: '/audit/disability-certifications',
    auditLogInput: 'auditLogEvidence -> AdminAuditLogEvidenceViewModel',
    dataScopeInput: 'dataScope/reviewerScope/actionScope -> AdminDataScopeActionViewModel',
    actionResultInput: 'action result -> AdminActionResultViewModel',
    pageContract: 'page consumes review action state/actionExecuted/disabledReason/safeMessage/refreshNeeded/auditEvidenceSummary only',
  },
  {
    route: '/leads',
    auditLogInput: 'auditLogEvidence -> AdminAuditLogEvidenceViewModel',
    dataScopeInput: 'dataScope/reviewerScope/actionScope -> AdminDataScopeActionViewModel',
    actionResultInput: 'action result -> AdminActionResultViewModel',
    pageContract: 'page consumes action result/action matrix/actionExecuted/disabledReason/safeMessage/refreshNeeded/auditEvidenceSummary only',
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

export function buildAdminActionResultViewModel(
  input?: AdminActionResultSeamInput | null,
): AdminActionResultViewModel {
  return {
    actionExecuted: input?.actionExecuted ?? false,
    auditEvidenceSummary: input?.auditEvidenceSummary ?? null,
    disabledReason: input?.disabledReason ?? null,
    refreshNeeded: input?.refreshNeeded ?? false,
    safeMessage: input?.safeMessage ?? null,
  };
}

export function buildAdminRealActionResultViewModel(
  input?: AdminRealActionResultSeamInput | null,
): AdminRealActionResultViewModel {
  return buildAdminActionResultViewModel(input);
}
