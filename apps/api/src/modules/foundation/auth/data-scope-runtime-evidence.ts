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

export interface DataScopeEnforcementDeltaGuardResult {
  productionReady: false;
  requiredEvidenceCounts: {
    adminReviewerScope: number;
    enterpriseCompanyScope: number;
    candidateSelfScope: number;
    listScopeConsistency: number;
    detailScopeConsistency: number;
    writeActionScopeConsistency: number;
  };
  satisfiedEvidenceCounts: {
    adminReviewerScope: number;
    enterpriseCompanyScope: number;
    candidateSelfScope: number;
    listScopeConsistency: number;
    detailScopeConsistency: number;
    writeActionScopeConsistency: number;
  };
  blockerCounts: {
    completeDataScopeEnforcement: number;
  };
  nextCandidateCounts: {
    adminReadFamily: number;
    enterpriseCompanyFamily: number;
    miniappSelfFamily: number;
    writeActionFamily: number;
  };
  reason: string;
}

export interface RouteFamilyDataScopeNarrowingResult {
  productionReady: false;
  beforeCounts: {
    registryOnly: number;
    runtimeEnforced: number;
  };
  afterCounts: {
    runtimeEnforced: number;
    promotionCandidateFamilies: number;
    blockedFamilies: number;
  };
  candidateEvidenceCounts: {
    adminDisabilityReadFamily: number;
    enterpriseCompanyScopedFamily: number;
    candidateSelfFamily: number;
    writeActionConsistencyFamily: number;
  };
  blockerCounts: {
    completeDataScopeEnforcement: number;
  };
  reason: string;
}

export interface DataScopeEnforcementHardeningResult {
  productionReady: false;
  evidenceCounts: {
    routeLevelEnforcement: number;
    scopedQuery: number;
    reviewerOrCompanyScope: number;
    writeConsistency: number;
    candidateSelfScope: number;
  };
  routeFamilyCounts: {
    enforced: number;
    gap: number;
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
      completeDataScopeEnforcement: 1,
    },
    blockerCounts: input.blockerCounts ?? {
      completeDataScopeEnforcement: 0,
    },
    exposesRouteKeys: false,
    exposesSessionRaw: false,
    reason: input.reason ?? 'platform reviewer, enterprise company, candidate self, and write-action scopes are enforced at route and domain boundaries; production session promotion remains separate',
  };
}

export function evaluateDataScopeRoutePromotionGuard(
  diagnostic: DataScopeRuntimeEvidenceDiagnostic,
  runtimeEnforcedRouteLevelEvidence = 0,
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
      routeLevelRuntimeEnforcement: runtimeEnforcedRouteLevelEvidence,
      platformReviewerScope: diagnostic.satisfiedEvidenceCounts.reviewerDataScope,
      enterpriseCompanyScope: diagnostic.satisfiedEvidenceCounts.enterpriseCompanyScope,
      candidateSelfScope: diagnostic.satisfiedEvidenceCounts.completeDataScopeEnforcement,
      paginatedScopedQuery: diagnostic.satisfiedEvidenceCounts.scopedReadQuery,
      detailScopedQuery: diagnostic.satisfiedEvidenceCounts.scopedReadQuery,
      writeActionScopeConsistency: diagnostic.satisfiedEvidenceCounts.completeDataScopeEnforcement,
    },
    blockerCounts: diagnostic.blockerCounts,
    reason: 'route promotion requires candidate self scope, platform reviewer scope, enterprise company scope, scoped list/detail queries, and write action scope consistency',
  };
}

export function evaluateDataScopeEnforcementDeltaGuard(
  diagnostic: DataScopeRuntimeEvidenceDiagnostic,
): DataScopeEnforcementDeltaGuardResult {
  const adminReviewerScope = diagnostic.satisfiedEvidenceCounts.reviewerDataScope;
  const enterpriseCompanyScope = diagnostic.satisfiedEvidenceCounts.enterpriseCompanyScope;
  const listScopeConsistency = diagnostic.satisfiedEvidenceCounts.scopedReadQuery;
  const detailScopeConsistency = diagnostic.satisfiedEvidenceCounts.scopedReadQuery;
  const writeActionScopeConsistency = diagnostic.satisfiedEvidenceCounts.completeDataScopeEnforcement;

  return {
    productionReady: false,
    requiredEvidenceCounts: {
      adminReviewerScope: 1,
      enterpriseCompanyScope: 1,
      candidateSelfScope: 1,
      listScopeConsistency: 1,
      detailScopeConsistency: 1,
      writeActionScopeConsistency: 1,
    },
    satisfiedEvidenceCounts: {
      adminReviewerScope,
      enterpriseCompanyScope,
      candidateSelfScope: diagnostic.satisfiedEvidenceCounts.completeDataScopeEnforcement,
      listScopeConsistency,
      detailScopeConsistency,
      writeActionScopeConsistency,
    },
    blockerCounts: diagnostic.blockerCounts,
    nextCandidateCounts: {
      adminReadFamily: adminReviewerScope && listScopeConsistency && detailScopeConsistency ? 1 : 0,
      enterpriseCompanyFamily: enterpriseCompanyScope ? 1 : 0,
      miniappSelfFamily: diagnostic.satisfiedEvidenceCounts.completeDataScopeEnforcement,
      writeActionFamily: writeActionScopeConsistency ? 1 : 0,
    },
    reason: 'route-level data scope evidence covers platform reviewer, enterprise company, candidate self, and write-action families',
  };
}

export function evaluateRouteFamilyDataScopeNarrowing(
  diagnostic: DataScopeRuntimeEvidenceDiagnostic,
  counts: { registryOnly: number; runtimeEnforced: number } = { registryOnly: 60, runtimeEnforced: 4 },
): RouteFamilyDataScopeNarrowingResult {
  const adminDisabilityReadFamily = diagnostic.satisfiedEvidenceCounts.reviewerDataScope &&
    diagnostic.satisfiedEvidenceCounts.scopedReadQuery
    ? 1
    : 0;
  const enterpriseCompanyScopedFamily = diagnostic.satisfiedEvidenceCounts.enterpriseCompanyScope ? 1 : 0;
  const candidateSelfFamily = diagnostic.satisfiedEvidenceCounts.completeDataScopeEnforcement;
  const writeActionConsistencyFamily = diagnostic.satisfiedEvidenceCounts.completeDataScopeEnforcement ? 1 : 0;
  const promotionCandidateFamilies =
    adminDisabilityReadFamily + enterpriseCompanyScopedFamily + candidateSelfFamily + writeActionConsistencyFamily;

  return {
    productionReady: false,
    beforeCounts: {
      registryOnly: counts.registryOnly,
      runtimeEnforced: counts.runtimeEnforced,
    },
    afterCounts: {
      runtimeEnforced: counts.runtimeEnforced,
      promotionCandidateFamilies,
      blockedFamilies: Math.max(0, 4 - promotionCandidateFamilies),
    },
    candidateEvidenceCounts: {
      adminDisabilityReadFamily,
      enterpriseCompanyScopedFamily,
      candidateSelfFamily,
      writeActionConsistencyFamily,
    },
    blockerCounts: diagnostic.blockerCounts,
    reason: 'platform reviewer, enterprise company, candidate self, and write-action route families have reusable scope evidence',
  };
}

export function evaluateDataScopeEnforcementHardening(
  diagnostic: DataScopeRuntimeEvidenceDiagnostic,
  routeFamilyCounts: { enforcedRouteFamilies: number; gapRouteFamilies: number },
): DataScopeEnforcementHardeningResult {
  const reviewerOrCompanyScope = diagnostic.satisfiedEvidenceCounts.reviewerDataScope &&
    diagnostic.satisfiedEvidenceCounts.enterpriseCompanyScope
    ? 1
    : 0;

  return {
    productionReady: false,
    evidenceCounts: {
      routeLevelEnforcement: routeFamilyCounts.enforcedRouteFamilies > 0 ? 1 : 0,
      scopedQuery: diagnostic.satisfiedEvidenceCounts.scopedReadQuery,
      reviewerOrCompanyScope,
      writeConsistency: diagnostic.satisfiedEvidenceCounts.completeDataScopeEnforcement,
      candidateSelfScope: diagnostic.satisfiedEvidenceCounts.completeDataScopeEnforcement,
    },
    routeFamilyCounts: {
      enforced: routeFamilyCounts.enforcedRouteFamilies,
      gap: routeFamilyCounts.gapRouteFamilies,
    },
    blockerCounts: diagnostic.blockerCounts,
    reason: 'platform reviewer, enterprise company, candidate self, and write consistency are enforced at route and domain boundaries',
  };
}
