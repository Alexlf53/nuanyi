import type {
  RbacP0RouteAction,
  RbacP0DataScope,
  RbacP0RuntimeEnforcementStage,
  RbacP0RouteSurface,
} from './modules/foundation/auth/route-permission-registry';

export interface RbacRoutePermissionMetadataDiagnostic extends Record<string, unknown> {
  routeCount: number;
  surfaceCounts: Record<RbacP0RouteSurface, number>;
  dataScopeCounts: Record<RbacP0DataScope, number>;
  runtimeEnforcedGapMatrix: Record<RbacP0RouteSurface, Record<RbacP0RouteAction, {
    runtimeEnforced: number;
    registryOnly: number;
  }>>;
  gapCategoryCounts: {
    runtimeEnforced: number;
    registryOnly: number;
  };
  runtimeEnforcementStageCounts: Record<RbacP0RuntimeEnforcementStage | 'blocked', number>;
  adminReadEnforcementReadiness: {
    candidate: number;
    blocked: number;
    runtimeEnforced: number;
    productionReady: false;
  };
  adminReadPromotionPreflight: {
    requiredEvidenceCounts: {
      realSessionSource: number;
      realPermissionSource: number;
      routePermissionWiring: number;
      reviewerDataScope: number;
      scopedReadQuery: number;
      materialPolicyBoundary: number;
    };
    satisfiedEvidenceCounts: {
      realSessionSource: number;
      realPermissionSource: number;
      routePermissionRegistry: number;
      routePermissionWiring: number;
      reviewerDataScope: number;
      scopedReadQuery: number;
      structuredErrorShape: number;
      materialPolicyBoundary: number;
    };
    blockerCounts: {
      realPermissionSource: number;
    };
    productionReady: false;
  };
  realPermissionSourcePreflight: {
    configured: boolean;
    productionReady: false;
    evidenceCounts: {
      routeRegistry: number;
      sessionSource: number;
      policySource: number;
      scopedDataSource: number;
    };
    blockerCounts: {
      realPermissionSource: number;
    };
    contractEvidence: boolean;
    managedConfigEvidence: boolean;
    managedConfigSchemaValid: boolean;
    externalBackendAdapterConfigured: boolean;
    source: string;
    exposesPermissionCodes: false;
    exposesRoleMappings: false;
    promotionChecklist: {
      productionReady: false;
      requiredEvidenceCounts: {
        managedPolicyConfig: number;
        managedConfigSchema: number;
        externalPermissionBackend: number;
        promotionGuard: number;
        safeDiagnostics: number;
      };
      satisfiedEvidenceCounts: {
        managedPolicyConfig: number;
        managedConfigSchema: number;
        externalPermissionBackend: number;
        promotionGuard: number;
        safeDiagnostics: number;
      };
      blockerCounts: {
        realPermissionBackend: number;
      };
      localEvidenceOnly: boolean;
      managedConfigDelta: {
        productionReady: false;
        requiredEvidenceCounts: {
          managedConfigSchema: number;
          externalBackendAdapter: number;
          safeErrorShape: number;
        };
        satisfiedEvidenceCounts: {
          managedConfigSchema: number;
          externalBackendAdapter: number;
          safeErrorShape: number;
        };
        blockerCounts: {
          realPermissionBackend: number;
        };
        narrowing: {
          productionReady: false;
          sourceStateCounts: {
            unconfigured: number;
            invalidConfig: number;
            localManagedConfig: number;
            externalBackendMissing: number;
          };
          remainingGapCounts: {
            realPermissionSource: number;
            externalPermissionBackend: number;
          };
          reason: string;
        };
        reason: string;
      };
      backendAdapter: {
        productionReady: false;
        sourceStateCounts: {
          unconfigured: number;
          invalidConfig: number;
          localManagedConfig: number;
          externalBackendMissing: number;
        };
        evidenceCounts: {
          managedConfig: number;
          backendAdapter: number;
          safeDiagnostics: number;
          productionBackendReady: number;
        };
        blockerCounts: {
          productionBackendReady: number;
        };
        reason: string;
      };
      reason: string;
    };
    reason: string;
  };
  dataScopeEnforcementPreflight: {
    productionReady: false;
    requiredEvidenceCounts: {
      reviewerDataScope: number;
      scopedReadQuery: number;
      leadActionScope: number;
      enterpriseCompanyScope: number;
      completeDataScopeEnforcement: number;
    };
    satisfiedEvidenceCounts: {
      reviewerDataScope: number;
      scopedReadQuery: number;
      leadActionScope: number;
      enterpriseCompanyScope: number;
      completeDataScopeEnforcement: number;
    };
    blockerCounts: {
      completeDataScopeEnforcement: number;
    };
    exposesRouteKeys: false;
    exposesSessionRaw: false;
    promotionChecklist: {
      productionReady: false;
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
      routeLevelDelta: {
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
      };
      routeFamilyNarrowing: {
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
      };
      hardening: {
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
      };
      reason: string;
    };
    reason: string;
  };
  auditLogPreflight: {
    productionReady: false;
    requiredEvidenceCounts: {
      auditReviewActions: number;
      materialViewActions: number;
      leadWriteActions: number;
      enterpriseApplicationInterviewActions: number;
    };
    satisfiedEvidenceCounts: {
      auditReviewActions: number;
      materialViewActions: number;
      leadWriteActions: number;
      enterpriseApplicationInterviewActions: number;
    };
    blockerCounts: {
      foundationAuditLog: number;
    };
    exposesUserPrivacy: false;
    exposesSessionRaw: false;
    exposesBusinessPayload: false;
    promotionChecklist: {
      productionReady: false;
      requiredEvidenceCounts: {
        productionWriter: number;
        auditReviewActions: number;
        materialViewActions: number;
        leadWriteActions: number;
        enterpriseApplicationInterviewActions: number;
        structuredErrorShape: number;
      };
      satisfiedEvidenceCounts: {
        productionWriter: number;
        auditReviewActions: number;
        materialViewActions: number;
        leadWriteActions: number;
        enterpriseApplicationInterviewActions: number;
        structuredErrorShape: number;
      };
      blockerCounts: {
        foundationAuditLog: number;
      };
      writerDelta: {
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
      };
      writerNarrowing: {
        productionReady: false;
        sinkConfigured: boolean;
        productionSinkConfigured: boolean;
        eventEnvelopeEvidence: boolean;
        actionCategoryCoverage: boolean;
        blockerCounts: {
          foundationAuditLog: number;
        };
        reason: string;
      };
      productionWriterSeam: {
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
      };
      reason: string;
    };
    reason: string;
  };
  runtimeEnforcedCounts: {
    total: number;
    bySurface: Record<RbacP0RouteSurface, number>;
  };
  exposesPermissionCodes: false;
  exposesRoleMappings: false;
  productionReady: false;
}
