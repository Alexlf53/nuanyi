import { Provider } from '@nestjs/common';

import {
  createDiagnosticRegistry,
  DiagnosticRegistry,
  DiagnosticItem,
  DiagnosticProvider,
  DIAGNOSTIC_PROVIDERS,
  DIAGNOSTIC_REGISTRY,
} from './modules/foundation/diagnostics';
import {
  RESUME_LEAD_PERSISTENCE_DIAGNOSTIC,
  ResumeLeadPersistenceDiagnostic,
} from './modules/domain/applications/resume-lead.persistence';
import {
  JOB_POSTING_PERSISTENCE_DIAGNOSTIC,
  JobPostingPersistenceDiagnostic,
} from './modules/domain/jobs/job-posting.persistence';
import {
  AUDIT_LOG_WRITER_DIAGNOSTIC,
  AuditLogWriterDiagnostic,
  createAuditLogWriterDiagnostic,
  evaluateAuditLogActionCoverageGuard,
  evaluateAuditLogProductionWriterSeam,
  evaluateAuditLogWriterDeltaGuard,
  evaluateAuditLogWriterNarrowing,
} from './modules/foundation/audit-log/audit-log-writer';
import {
  DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC,
  DataScopeRuntimeEvidenceDiagnostic,
  createDataScopeRuntimeEvidenceDiagnostic,
  evaluateDataScopeEnforcementHardening,
  evaluateDataScopeEnforcementDeltaGuard,
  evaluateRouteFamilyDataScopeNarrowing,
  evaluateDataScopeRoutePromotionGuard,
} from './modules/foundation/auth/data-scope-runtime-evidence';
import {
  PRODUCTION_POLICY_SOURCE_DIAGNOSTIC,
  ProductionPolicySourceDiagnostic,
  createProductionPolicySourceDiagnostic,
  evaluateManagedPolicyConfigAdapterDelta,
  evaluateManagedPolicySourceNarrowing,
  evaluateProductionPolicyBackendAdapter,
  evaluateProductionPolicyPromotionGuard,
} from './modules/foundation/auth/production-policy-source';
import {
  SESSION_SOURCE_DIAGNOSTIC,
  SessionSourceDiagnostic,
} from './modules/foundation/auth/session-adapter';
import {
  RBAC_P0_ROUTE_PERMISSION_METADATA,
  RbacP0RouteAction,
  RbacP0DataScope,
  RbacP0RuntimeEnforcementStage,
  RbacP0RouteSurface,
} from './modules/foundation/auth/route-permission-registry';
import {
  createMaterialAccessDiagnostic,
  MaterialAccessDiagnostic,
} from './modules/foundation/files/material-access';

export const RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY = 'resumeLead.persistence';
export const JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY = 'jobPosting.persistence';
export const SESSION_SOURCE_DIAGNOSTIC_KEY = 'auth.sessionSource';
export const MATERIAL_ACCESS_DIAGNOSTIC_KEY = 'materialAccess.provider';
export const RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY = 'rbac.routePermissionMetadata';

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

export function createResumeLeadPersistenceDiagnosticProvider(
  diagnostic: ResumeLeadPersistenceDiagnostic,
): DiagnosticProvider {
  return {
    collect: (): DiagnosticItem => ({
      key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
      status: diagnostic.readProvider === 'prisma' && diagnostic.writeProvider === 'prisma' ? 'ok' : 'degraded',
      details: {
        mode: diagnostic.mode,
        databaseUrlConfigured: diagnostic.databaseUrlConfigured,
        readProvider: diagnostic.readProvider,
        writeProvider: diagnostic.writeProvider,
        ...(diagnostic.readFallbackReason ? { readFallbackReason: diagnostic.readFallbackReason } : {}),
        ...(diagnostic.writeFallbackReason ? { writeFallbackReason: diagnostic.writeFallbackReason } : {}),
      },
    }),
  };
}

export function createJobPostingPersistenceDiagnosticProvider(
  diagnostic: JobPostingPersistenceDiagnostic,
): DiagnosticProvider {
  return {
    collect: (): DiagnosticItem => ({
      key: JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
      status: 'degraded',
      details: {
        mode: diagnostic.mode,
        databaseUrlConfigured: diagnostic.databaseUrlConfigured,
        runtimeProvider: diagnostic.runtimeProvider,
        devFilePersistenceEnabled: diagnostic.devFilePersistenceEnabled,
        prismaSeamProvider: diagnostic.prismaSeamProvider,
        productionReady: diagnostic.productionReady,
        ...(diagnostic.reason ? { reason: diagnostic.reason } : {}),
      },
    }),
  };
}

export function createSessionSourceDiagnosticProvider(
  diagnostic: SessionSourceDiagnostic,
): DiagnosticProvider {
  return {
    collect: (): DiagnosticItem => ({
      key: SESSION_SOURCE_DIAGNOSTIC_KEY,
      status: diagnostic.realSessionEnabled ? 'ok' : diagnostic.adapter === 'real' ? 'failed' : 'degraded',
      details: {
        mode: diagnostic.mode,
        adapter: diagnostic.adapter,
        source: diagnostic.source,
        fallbackEnabled: diagnostic.fallbackEnabled,
        realSessionEnabled: diagnostic.realSessionEnabled,
        ...(diagnostic.realSessionSourceConfigured === undefined
          ? {}
          : { realSessionSourceConfigured: diagnostic.realSessionSourceConfigured }),
        productionReady: diagnostic.productionReady,
        reason: diagnostic.reason,
      },
    }),
  };
}

export function createMaterialAccessDiagnosticProvider(
  diagnostic: MaterialAccessDiagnostic,
): DiagnosticProvider {
  return {
    collect: (): DiagnosticItem => ({
      key: MATERIAL_ACCESS_DIAGNOSTIC_KEY,
      status:
        diagnostic.safeUrlProviderConfigured && diagnostic.provider !== 'dev'
          ? 'ok'
          : 'degraded',
      details: {
        provider: diagnostic.provider,
        lookupConfigured: diagnostic.lookupConfigured,
        lookupProvider: diagnostic.lookupProvider,
        safeUrlProviderConfigured: diagnostic.safeUrlProviderConfigured,
        safeUrlProvider: diagnostic.safeUrlProvider,
        realSafeUrlProviderConfigured: diagnostic.realSafeUrlProviderConfigured,
        uploadTokenProvider: diagnostic.uploadTokenProvider,
        materialSessionProvider: diagnostic.materialSessionProvider,
        productionReady: diagnostic.productionReady,
        controlledRouteConfigured: diagnostic.controlledRouteConfigured,
        authorizationBoundary: diagnostic.authorizationBoundary,
        returnsPrivateStorageFields: diagnostic.returnsPrivateStorageFields,
        reason: diagnostic.reason,
      },
    }),
  };
}

export function createRbacRoutePermissionMetadataDiagnostic(
  policySource: ProductionPolicySourceDiagnostic = createProductionPolicySourceDiagnostic(),
  dataScopeEvidence: DataScopeRuntimeEvidenceDiagnostic = createDataScopeRuntimeEvidenceDiagnostic(),
  auditLogWriter: AuditLogWriterDiagnostic = createAuditLogWriterDiagnostic(),
): RbacRoutePermissionMetadataDiagnostic {
  const metadataItems = Object.values(RBAC_P0_ROUTE_PERMISSION_METADATA);
  const surfaceCounts: Record<RbacP0RouteSurface, number> = {
    admin: 0,
    enterprise: 0,
    miniapp: 0,
  };
  const dataScopeCounts: Record<RbacP0DataScope, number> = {
    platform_global: 0,
    platform_audit_scope: 0,
    platform_lead_scope: 0,
    enterprise_company: 0,
    miniapp_self: 0,
    public: 0,
  };
  const runtimeEnforcedBySurface: Record<RbacP0RouteSurface, number> = {
    admin: 0,
    enterprise: 0,
    miniapp: 0,
  };
  const runtimeEnforcementStageCounts: Record<RbacP0RuntimeEnforcementStage | 'blocked', number> = {
    runtime_enforced: 0,
    candidate: 0,
    registry_only: 0,
    blocked: 0,
  };
  const runtimeEnforcedGapMatrix: Record<RbacP0RouteSurface, Record<RbacP0RouteAction, {
    runtimeEnforced: number;
    registryOnly: number;
  }>> = {
    admin: {
      read: { runtimeEnforced: 0, registryOnly: 0 },
      write: { runtimeEnforced: 0, registryOnly: 0 },
    },
    enterprise: {
      read: { runtimeEnforced: 0, registryOnly: 0 },
      write: { runtimeEnforced: 0, registryOnly: 0 },
    },
    miniapp: {
      read: { runtimeEnforced: 0, registryOnly: 0 },
      write: { runtimeEnforced: 0, registryOnly: 0 },
    },
  };

  for (const metadata of metadataItems) {
    surfaceCounts[metadata.surface] += 1;
    dataScopeCounts[metadata.dataScope] += 1;
    runtimeEnforcementStageCounts[metadata.runtimeEnforcementStage] += 1;

    if (metadata.runtimeEnforced) {
      runtimeEnforcedBySurface[metadata.surface] += 1;
      runtimeEnforcedGapMatrix[metadata.surface][metadata.action].runtimeEnforced += 1;
    } else {
      runtimeEnforcedGapMatrix[metadata.surface][metadata.action].registryOnly += 1;
    }
  }

  const runtimeEnforcedTotal = Object.values(runtimeEnforcedBySurface).reduce((sum, count) => sum + count, 0);
  const policySourceEvidenceCount = policySource.configured ? 1 : 0;
  const realPermissionSourceBlockerCount = policySource.configured ? 0 : 1;
  const policyPromotionGuard = evaluateProductionPolicyPromotionGuard(policySource);
  const managedPolicyConfigDelta = evaluateManagedPolicyConfigAdapterDelta(policySource);
  const managedPolicySourceNarrowing = evaluateManagedPolicySourceNarrowing(policySource);
  const policyBackendAdapter = evaluateProductionPolicyBackendAdapter(policySource);
  const dataScopePromotionGuard = evaluateDataScopeRoutePromotionGuard(dataScopeEvidence, 1);
  const dataScopeDeltaGuard = evaluateDataScopeEnforcementDeltaGuard(dataScopeEvidence);
  const routeFamilyDataScopeNarrowing = evaluateRouteFamilyDataScopeNarrowing(dataScopeEvidence, {
    registryOnly: metadataItems.length - runtimeEnforcedTotal,
    runtimeEnforced: runtimeEnforcedTotal,
  });
  const dataScopeHardening = evaluateDataScopeEnforcementHardening(dataScopeEvidence, {
    enforcedRouteFamilies: 4,
    gapRouteFamilies: 0,
  });
  const auditLogCoverageGuard = evaluateAuditLogActionCoverageGuard(auditLogWriter);
  const auditLogWriterDeltaGuard = evaluateAuditLogWriterDeltaGuard(auditLogWriter);
  const auditLogWriterNarrowing = evaluateAuditLogWriterNarrowing(auditLogWriter);
  const auditLogProductionWriterSeam = evaluateAuditLogProductionWriterSeam(auditLogWriter);
  const adminReadEnforcementCandidateCount = metadataItems.filter((metadata) =>
    metadata.surface === 'admin' &&
    metadata.action === 'read' &&
    metadata.dataScope === 'platform_audit_scope' &&
    metadata.runtimeEnforcementStage === 'candidate',
  ).length;
  const adminReadEnforcedCount = metadataItems.filter((metadata) =>
    metadata.surface === 'admin' &&
    metadata.action === 'read' &&
    metadata.dataScope === 'platform_audit_scope' &&
    metadata.runtimeEnforcementStage === 'runtime_enforced',
  ).length;
  const adminMaterialRouteFamilyBlockedCount = 1;
  runtimeEnforcementStageCounts.blocked += adminMaterialRouteFamilyBlockedCount;

  return {
    routeCount: metadataItems.length,
    surfaceCounts,
    dataScopeCounts,
    runtimeEnforcedGapMatrix,
    gapCategoryCounts: {
      runtimeEnforced: runtimeEnforcedTotal,
      registryOnly: metadataItems.length - runtimeEnforcedTotal,
    },
    runtimeEnforcementStageCounts,
    adminReadEnforcementReadiness: {
      candidate: adminReadEnforcementCandidateCount,
      blocked: adminMaterialRouteFamilyBlockedCount,
      runtimeEnforced: adminReadEnforcedCount,
      productionReady: false,
    },
    adminReadPromotionPreflight: {
      requiredEvidenceCounts: {
        realSessionSource: 1,
        realPermissionSource: 1,
        routePermissionWiring: 1,
        reviewerDataScope: 1,
        scopedReadQuery: 1,
        materialPolicyBoundary: 1,
      },
      satisfiedEvidenceCounts: {
        realSessionSource: 1,
        realPermissionSource: policySourceEvidenceCount,
        routePermissionRegistry: 1,
        routePermissionWiring: 1,
        reviewerDataScope: 1,
        scopedReadQuery: 1,
        structuredErrorShape: 1,
        materialPolicyBoundary: 1,
      },
      blockerCounts: {
        realPermissionSource: realPermissionSourceBlockerCount,
      },
      productionReady: false,
    },
    realPermissionSourcePreflight: {
      configured: policySource.configured,
      productionReady: false,
      evidenceCounts: {
        routeRegistry: 1,
        sessionSource: 1,
        policySource: policySourceEvidenceCount,
        scopedDataSource: 1,
      },
      blockerCounts: {
        realPermissionSource: realPermissionSourceBlockerCount,
      },
      contractEvidence: policySource.contractEvidence,
      managedConfigEvidence: policySource.managedConfigEvidence,
      managedConfigSchemaValid: policySource.managedConfigSchemaValid,
      externalBackendAdapterConfigured: policySource.externalBackendAdapterConfigured,
      source: policySource.source,
      exposesPermissionCodes: false,
      exposesRoleMappings: false,
      promotionChecklist: {
        productionReady: false,
        requiredEvidenceCounts: {
          ...policyPromotionGuard.requiredEvidenceCounts,
          promotionGuard: 1,
          safeDiagnostics: 1,
        },
        satisfiedEvidenceCounts: {
          ...policyPromotionGuard.satisfiedEvidenceCounts,
          promotionGuard: 1,
          safeDiagnostics: 1,
        },
        blockerCounts: policyPromotionGuard.blockerCounts,
        localEvidenceOnly: policySource.configured,
        managedConfigDelta: {
          ...managedPolicyConfigDelta,
          narrowing: managedPolicySourceNarrowing,
        },
        backendAdapter: policyBackendAdapter,
        reason: policyPromotionGuard.reason,
      },
      reason: policySource.reason,
    },
    dataScopeEnforcementPreflight: {
      productionReady: false,
      requiredEvidenceCounts: dataScopeEvidence.requiredEvidenceCounts,
      satisfiedEvidenceCounts: dataScopeEvidence.satisfiedEvidenceCounts,
      blockerCounts: dataScopeEvidence.blockerCounts,
      exposesRouteKeys: false,
      exposesSessionRaw: false,
      promotionChecklist: {
        productionReady: false,
        requiredEvidenceCounts: dataScopePromotionGuard.requiredEvidenceCounts,
        satisfiedEvidenceCounts: dataScopePromotionGuard.satisfiedEvidenceCounts,
        blockerCounts: dataScopePromotionGuard.blockerCounts,
        routeLevelDelta: dataScopeDeltaGuard,
        routeFamilyNarrowing: routeFamilyDataScopeNarrowing,
        hardening: dataScopeHardening,
        reason: dataScopePromotionGuard.reason,
      },
      reason: dataScopeEvidence.reason,
    },
    auditLogPreflight: {
      productionReady: false,
      requiredEvidenceCounts: auditLogWriter.requiredEvidenceCounts,
      satisfiedEvidenceCounts: auditLogWriter.satisfiedEvidenceCounts,
      blockerCounts: auditLogWriter.blockerCounts,
      exposesUserPrivacy: false,
      exposesSessionRaw: false,
      exposesBusinessPayload: false,
      promotionChecklist: {
        productionReady: false,
        requiredEvidenceCounts: {
          ...auditLogCoverageGuard.requiredEvidenceCounts,
          structuredErrorShape: 1,
        },
        satisfiedEvidenceCounts: {
          ...auditLogCoverageGuard.satisfiedEvidenceCounts,
          structuredErrorShape: 1,
        },
        blockerCounts: auditLogCoverageGuard.blockerCounts,
        writerDelta: auditLogWriterDeltaGuard,
        writerNarrowing: auditLogWriterNarrowing,
        productionWriterSeam: auditLogProductionWriterSeam,
        reason: auditLogCoverageGuard.reason,
      },
      reason: auditLogWriter.reason,
    },
    runtimeEnforcedCounts: {
      total: runtimeEnforcedTotal,
      bySurface: runtimeEnforcedBySurface,
    },
    exposesPermissionCodes: false,
    exposesRoleMappings: false,
    productionReady: false,
  };
}

export function createRbacRoutePermissionMetadataDiagnosticProvider(
  policySource: ProductionPolicySourceDiagnostic = createProductionPolicySourceDiagnostic(),
  dataScopeEvidence: DataScopeRuntimeEvidenceDiagnostic = createDataScopeRuntimeEvidenceDiagnostic(),
  auditLogWriter: AuditLogWriterDiagnostic = createAuditLogWriterDiagnostic(),
): DiagnosticProvider {
  return {
    collect: (): DiagnosticItem => ({
      key: RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY,
      status: 'degraded',
      details: createRbacRoutePermissionMetadataDiagnostic(policySource, dataScopeEvidence, auditLogWriter),
    }),
  };
}

export function createRootDiagnosticProviders(input: {
  resumeLeadPersistence: ResumeLeadPersistenceDiagnostic;
  jobPostingPersistence: JobPostingPersistenceDiagnostic;
  sessionSource: SessionSourceDiagnostic;
  policySource?: ProductionPolicySourceDiagnostic;
  dataScopeEvidence?: DataScopeRuntimeEvidenceDiagnostic;
  auditLogWriter?: AuditLogWriterDiagnostic;
  materialAccess?: MaterialAccessDiagnostic;
}): DiagnosticProvider[] {
  return [
    createResumeLeadPersistenceDiagnosticProvider(input.resumeLeadPersistence),
    createJobPostingPersistenceDiagnosticProvider(input.jobPostingPersistence),
    createSessionSourceDiagnosticProvider(input.sessionSource),
    createMaterialAccessDiagnosticProvider(input.materialAccess ?? createMaterialAccessDiagnostic()),
    createRbacRoutePermissionMetadataDiagnosticProvider(
      input.policySource ?? createProductionPolicySourceDiagnostic(),
      input.dataScopeEvidence ?? createDataScopeRuntimeEvidenceDiagnostic(),
      input.auditLogWriter ?? createAuditLogWriterDiagnostic(),
    ),
  ];
}

export const ROOT_DIAGNOSTIC_PROVIDERS: Provider = {
  provide: DIAGNOSTIC_PROVIDERS,
  inject: [
    RESUME_LEAD_PERSISTENCE_DIAGNOSTIC,
    JOB_POSTING_PERSISTENCE_DIAGNOSTIC,
    SESSION_SOURCE_DIAGNOSTIC,
    PRODUCTION_POLICY_SOURCE_DIAGNOSTIC,
    DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC,
    AUDIT_LOG_WRITER_DIAGNOSTIC,
  ],
  useFactory: (
    resumeLeadPersistence: ResumeLeadPersistenceDiagnostic,
    jobPostingPersistence: JobPostingPersistenceDiagnostic,
    sessionSource: SessionSourceDiagnostic,
    policySource: ProductionPolicySourceDiagnostic,
    dataScopeEvidence: DataScopeRuntimeEvidenceDiagnostic,
    auditLogWriter: AuditLogWriterDiagnostic,
  ) =>
    createRootDiagnosticProviders({
      resumeLeadPersistence,
      jobPostingPersistence,
      sessionSource,
      policySource,
      dataScopeEvidence,
      auditLogWriter,
      materialAccess: createMaterialAccessDiagnostic({
        provider: 'dev',
        lookupConfigured: true,
      }),
    }),
};

export const ROOT_DIAGNOSTIC_REGISTRY: Provider = {
  provide: DIAGNOSTIC_REGISTRY,
  inject: [DIAGNOSTIC_PROVIDERS],
  useFactory: (providers: DiagnosticProvider[]): DiagnosticRegistry => createDiagnosticRegistry(providers),
};
