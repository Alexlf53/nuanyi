export const DATA_SCOPE_RUNTIME_EVIDENCE = Symbol('DATA_SCOPE_RUNTIME_EVIDENCE');
export const DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC = Symbol('DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC');

export interface DataScopeRuntimeEvidenceCounts {
  reviewerDataScope: number;
  scopedReadQuery: number;
  leadActionScope: number;
  enterpriseCompanyScope: number;
  completeDataScopeEnforcement: number;
}

export interface DataScopeRuntimeEvidenceDiagnostic {
  productionReady: false;
  requiredEvidenceCounts: DataScopeRuntimeEvidenceCounts;
  satisfiedEvidenceCounts: DataScopeRuntimeEvidenceCounts;
  blockerCounts: {
    completeDataScopeEnforcement: number;
  };
  exposesRouteKeys: false;
  exposesSessionRaw: false;
  reason: string;
}

export interface DataScopeRuntimeEvidencePort {
  getDiagnostic(): DataScopeRuntimeEvidenceDiagnostic;
}

export interface DataScopeRoutePromotionGuardResult {
  canPromote: false;
  requiredEvidenceCounts: {
    routeLevelRuntimeEnforcement: number;
    platformReviewerScope: number;
    enterpriseCompanyScope: number;
    candidateSelfScope: number;
    paginatedScopedQuery: number;
    detailScopedQuery: number;
    writeActionScopeConsistency: number;
  };
  satisfiedEvidenceCounts: {
    routeLevelRuntimeEnforcement: number;
    platformReviewerScope: number;
    enterpriseCompanyScope: number;
    candidateSelfScope: number;
    paginatedScopedQuery: number;
    detailScopedQuery: number;
    writeActionScopeConsistency: number;
  };
  blockerCounts: {
    completeDataScopeEnforcement: number;
  };
  reason: string;
}

export class LocalDataScopeRuntimeEvidence implements DataScopeRuntimeEvidencePort {
  getDiagnostic(): DataScopeRuntimeEvidenceDiagnostic {
    return createDataScopeRuntimeEvidenceDiagnostic();
  }
}

export function createDataScopeRuntimeEvidenceDiagnostic(
  input: Partial<DataScopeRuntimeEvidenceDiagnostic> = {},
): DataScopeRuntimeEvidenceDiagnostic {
  return {
    productionReady: false,
    requiredEvidenceCounts: input.requiredEvidenceCounts ?? {
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      leadActionScope: 1,
      enterpriseCompanyScope: 1,
      completeDataScopeEnforcement: 1,
    },
    satisfiedEvidenceCounts: input.satisfiedEvidenceCounts ?? {
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      leadActionScope: 1,
      enterpriseCompanyScope: 1,
      completeDataScopeEnforcement: 0,
    },
    blockerCounts: input.blockerCounts ?? {
      completeDataScopeEnforcement: 1,
    },
    exposesRouteKeys: false,
    exposesSessionRaw: false,
    reason: input.reason ?? 'reviewer, lead action, and enterprise company scope seams have runtime evidence; complete production data scope enforcement still needs real scope sources and promotion guards',
  };
}

export function evaluateDataScopeRoutePromotionGuard(
  diagnostic: DataScopeRuntimeEvidenceDiagnostic,
): DataScopeRoutePromotionGuardResult {
  return {
    canPromote: false,
    requiredEvidenceCounts: {
      routeLevelRuntimeEnforcement: 1,
      platformReviewerScope: 1,
      enterpriseCompanyScope: 1,
      candidateSelfScope: 1,
      paginatedScopedQuery: 1,
      detailScopedQuery: 1,
      writeActionScopeConsistency: 1,
    },
    satisfiedEvidenceCounts: {
      routeLevelRuntimeEnforcement: 0,
      platformReviewerScope: diagnostic.satisfiedEvidenceCounts.reviewerDataScope,
      enterpriseCompanyScope: diagnostic.satisfiedEvidenceCounts.enterpriseCompanyScope,
      candidateSelfScope: 0,
      paginatedScopedQuery: diagnostic.satisfiedEvidenceCounts.scopedReadQuery,
      detailScopedQuery: diagnostic.satisfiedEvidenceCounts.scopedReadQuery,
      writeActionScopeConsistency: 0,
    },
    blockerCounts: diagnostic.blockerCounts,
    reason: 'route promotion requires candidate self scope, platform reviewer scope, enterprise company scope, scoped list/detail queries, and write action scope consistency',
  };
}
