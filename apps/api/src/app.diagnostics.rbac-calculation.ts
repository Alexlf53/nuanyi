import { DiagnosticItem, DiagnosticProvider } from './modules/foundation/diagnostics';
import {
  AuditLogWriterDiagnostic,
  createAuditLogWriterDiagnostic,
  evaluateAuditLogActionCoverageGuard,
  evaluateAuditLogProductionWriterSeam,
  evaluateAuditLogWriterDeltaGuard,
  evaluateAuditLogWriterNarrowing,
} from './modules/foundation/audit-log/audit-log-writer';
import {
  DataScopeRuntimeEvidenceDiagnostic,
  createDataScopeRuntimeEvidenceDiagnostic,
  evaluateDataScopeEnforcementHardening,
  evaluateDataScopeEnforcementDeltaGuard,
  evaluateRouteFamilyDataScopeNarrowing,
  evaluateDataScopeRoutePromotionGuard,
} from './modules/foundation/auth/data-scope-runtime-evidence';
import {
  ProductionPolicySourceDiagnostic,
  createProductionPolicySourceDiagnostic,
  evaluateManagedPolicyConfigAdapterDelta,
  evaluateManagedPolicySourceNarrowing,
  evaluateProductionPolicyBackendAdapter,
  evaluateProductionPolicyPromotionGuard,
} from './modules/foundation/auth/production-policy-source';
import {
  RBAC_P0_ROUTE_PERMISSION_METADATA,
  RbacP0RouteAction,
  RbacP0DataScope,
  RbacP0RuntimeEnforcementStage,
  RbacP0RouteSurface,
} from './modules/foundation/auth/route-permission-registry';
import type { RbacRoutePermissionMetadataDiagnostic } from './app.diagnostics.rbac-metadata';

export const RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY = 'rbac.routePermissionMetadata';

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
