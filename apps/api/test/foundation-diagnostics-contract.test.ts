import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  createDiagnosticRegistry,
  DiagnosticItem,
  DIAGNOSTIC_REGISTRY,
} from '../src/modules/foundation/diagnostics';
import { HealthController } from '../src/modules/foundation/health/health.controller';
import {
  InProcessAuditLogWriter,
  ProductionAuditLogWriterAdapter,
  createAuditLogWriterDiagnostic,
  createAuditLogWriteEventEnvelope,
  evaluateAuditLogActionCoverageGuard,
  evaluateAuditLogProductionWriterSeam,
  evaluateAuditLogWriterDeltaGuard,
  UnconfiguredAuditLogWriter,
} from '../src/modules/foundation/audit-log/audit-log-writer';
import {
  createMaterialAccessDiagnosticProvider,
  createJobPostingPersistenceDiagnosticProvider,
  createResumeLeadPersistenceDiagnosticProvider,
  createRbacRoutePermissionMetadataDiagnostic,
  createRbacRoutePermissionMetadataDiagnosticProvider,
  createSessionSourceDiagnosticProvider,
  createRootDiagnosticProviders,
  JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
  MATERIAL_ACCESS_DIAGNOSTIC_KEY,
  RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY,
  RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
  SESSION_SOURCE_DIAGNOSTIC_KEY,
} from '../src/app.diagnostics';
import { createJobPostingPersistenceDiagnostic } from '../src/modules/domain/jobs/job-posting.persistence';
import { createMaterialAccessDiagnostic } from '../src/modules/foundation/files/material-access';
import {
  createDataScopeRuntimeEvidenceDiagnostic,
  evaluateDataScopeEnforcementHardening,
  evaluateDataScopeEnforcementDeltaGuard,
  evaluateRouteFamilyDataScopeNarrowing,
  evaluateDataScopeRoutePromotionGuard,
  LocalDataScopeRuntimeEvidence,
} from '../src/modules/foundation/auth/data-scope-runtime-evidence';
import {
  createProductionPolicySource,
  createProductionPolicySourceDiagnostic,
  evaluateManagedPolicyConfigAdapterDelta,
  evaluateProductionPolicyBackendAdapter,
  evaluateProductionPolicyPromotionGuard,
  createProductionPolicySourceFromConfig,
  createProductionPolicySourceFromBackendEvidence,
  parseProductionPolicyManagedConfig,
  LocalTestProductionPolicySource,
  ManagedLocalProductionPolicySource,
  PRODUCTION_POLICY_BACKEND_EVIDENCE_ENV,
  PRODUCTION_POLICY_MANAGED_CONFIG_FILE_ENV,
  PRODUCTION_POLICY_MANAGED_CONFIG_ENV,
  PRODUCTION_POLICY_SOURCE_MODE_ENV,
  UnconfiguredProductionPolicySource,
} from '../src/modules/foundation/auth/production-policy-source';
import {
  createSessionSourceDiagnostic,
  RuntimeAuthSessionSource,
} from '../src/modules/foundation/auth/session-adapter';
import { AuthRepository } from '../src/modules/foundation/auth/auth.repository';
import { InMemoryRbacPermissionSource } from '../src/modules/foundation/auth/rbac-permission-source';
import {
  listTypeScriptFiles,
  readWorkspaceDirectory,
  readWorkspaceFile,
} from './support/source-test-support';
import {
  assertNoForbiddenDiagnosticText,
  assertRbacProductionBlockerSummary,
  findDiagnosticItem,
} from './helpers/foundation-diagnostics-test-helpers';

function assertDiagnosticItemShape(item: DiagnosticItem, expected: DiagnosticItem) {
  assert.deepEqual(Object.keys(item).sort(), Object.keys(expected).sort());
  assert.equal(typeof item.key, 'string');
  assert.equal(['ok', 'degraded', 'failed'].includes(item.status), true);
  assert.deepEqual(item, expected);
}

async function runRegistryContract() {
  const registry = createDiagnosticRegistry([
    {
      collect: () => ({
        key: 'api.persistence',
        status: 'ok',
        details: { mode: 'memory' },
      }),
    },
    {
      collect: async (): Promise<DiagnosticItem> => ({
        key: 'api.queue',
        status: 'degraded',
        details: { lagSeconds: 12 },
      }),
    },
  ]);

  assert.equal(typeof DIAGNOSTIC_REGISTRY, 'symbol');
  const items = await registry.collect();
  assert.deepEqual(items, [
    {
      key: 'api.persistence',
      status: 'ok',
      details: { mode: 'memory' },
    },
    {
      key: 'api.queue',
      status: 'degraded',
      details: { lagSeconds: 12 },
    },
  ]);
  assertDiagnosticItemShape(items[0] as DiagnosticItem, {
    key: 'api.persistence',
    status: 'ok',
    details: { mode: 'memory' },
  });
  assertDiagnosticItemShape(items[1] as DiagnosticItem, {
    key: 'api.queue',
    status: 'degraded',
    details: { lagSeconds: 12 },
  });
}

async function runResumeLeadPersistenceDiagnosticContract() {
  const memoryProvider = createResumeLeadPersistenceDiagnosticProvider({
    mode: 'memory',
    databaseUrlConfigured: false,
    readProvider: 'memory',
    writeProvider: 'memory',
    readFallbackReason: 'persistence mode forces memory',
    writeFallbackReason: 'persistence mode forces memory',
  });
  const memoryItem = await memoryProvider.collect();
  assertDiagnosticItemShape(memoryItem, {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'memory',
      databaseUrlConfigured: false,
      readProvider: 'memory',
      writeProvider: 'memory',
      readFallbackReason: 'persistence mode forces memory',
      writeFallbackReason: 'persistence mode forces memory',
    },
  });

  const autoProvider = createResumeLeadPersistenceDiagnosticProvider({
    mode: 'auto',
    databaseUrlConfigured: true,
    readProvider: 'prisma',
    writeProvider: 'prisma',
  });
  assertDiagnosticItemShape(await autoProvider.collect(), {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'ok',
    details: {
      mode: 'auto',
      databaseUrlConfigured: true,
      readProvider: 'prisma',
      writeProvider: 'prisma',
    },
  });

  const prismaProvider = createResumeLeadPersistenceDiagnosticProvider({
    mode: 'prisma',
    databaseUrlConfigured: true,
    readProvider: 'prisma',
    writeProvider: 'prisma',
  });
  assertDiagnosticItemShape(await prismaProvider.collect(), {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'ok',
    details: {
      mode: 'prisma',
      databaseUrlConfigured: true,
      readProvider: 'prisma',
      writeProvider: 'prisma',
    },
  });

  const rootProviders = createRootDiagnosticProviders({
    resumeLeadPersistence: {
      mode: 'auto',
      databaseUrlConfigured: true,
      readProvider: 'memory',
      writeProvider: 'prisma',
      readFallbackReason: 'read Prisma delegates are incomplete',
    },
    jobPostingPersistence: {
      mode: 'auto',
      databaseUrlConfigured: false,
      runtimeProvider: 'memory',
      devFilePersistenceEnabled: false,
      prismaSeamProvider: 'none',
      productionReady: false,
      reason: 'DATABASE_URL is not configured',
    },
    sessionSource: createSessionSourceDiagnostic({ mode: 'auto' }),
  });
  assert.equal(rootProviders.length, 5);

  const registry = createDiagnosticRegistry(rootProviders);
  const rootItems = await registry.collect();
  assert.deepEqual(rootItems, [
    {
      key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
      status: 'degraded',
      details: {
        mode: 'auto',
        databaseUrlConfigured: true,
        readProvider: 'memory',
        writeProvider: 'prisma',
        readFallbackReason: 'read Prisma delegates are incomplete',
      },
    },
    {
      key: JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
      status: 'degraded',
      details: {
        mode: 'auto',
        databaseUrlConfigured: false,
        runtimeProvider: 'memory',
        devFilePersistenceEnabled: false,
        prismaSeamProvider: 'none',
        productionReady: false,
        reason: 'DATABASE_URL is not configured',
      },
    },
    {
      key: SESSION_SOURCE_DIAGNOSTIC_KEY,
      status: 'failed',
      details: {
        mode: 'auto',
        adapter: 'real',
        source: 'unconfigured',
        fallbackEnabled: false,
        realSessionEnabled: false,
        realSessionSourceConfigured: false,
        productionReady: false,
        reason: 'auto mode resolves to real session handling; header mode must be explicit',
      },
    },
    {
      key: MATERIAL_ACCESS_DIAGNOSTIC_KEY,
      status: 'degraded',
      details: {
        provider: 'unconfigured',
        lookupConfigured: false,
        lookupProvider: 'unconfigured',
        safeUrlProviderConfigured: false,
        safeUrlProvider: 'unconfigured',
        realSafeUrlProviderConfigured: false,
        uploadTokenProvider: 'unconfigured',
        materialSessionProvider: 'unconfigured',
        productionReady: false,
        controlledRouteConfigured: false,
        authorizationBoundary: 'session-seam-only',
        returnsPrivateStorageFields: false,
        reason: 'real OSS safe URL provider is not configured yet',
      },
    },
    {
      key: RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY,
      status: 'degraded',
      details: createRbacRoutePermissionMetadataDiagnostic(),
    },
  ]);
  assertDiagnosticItemShape(rootItems[0] as DiagnosticItem, {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'auto',
      databaseUrlConfigured: true,
      readProvider: 'memory',
      writeProvider: 'prisma',
      readFallbackReason: 'read Prisma delegates are incomplete',
    },
  });
  assertDiagnosticItemShape(rootItems[1] as DiagnosticItem, {
    key: JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'auto',
      databaseUrlConfigured: false,
      runtimeProvider: 'memory',
      devFilePersistenceEnabled: false,
      prismaSeamProvider: 'none',
      productionReady: false,
      reason: 'DATABASE_URL is not configured',
    },
  });
  assertDiagnosticItemShape(rootItems[2] as DiagnosticItem, {
    key: SESSION_SOURCE_DIAGNOSTIC_KEY,
    status: 'failed',
    details: {
      mode: 'auto',
      adapter: 'real',
      source: 'unconfigured',
      fallbackEnabled: false,
      realSessionEnabled: false,
      realSessionSourceConfigured: false,
      productionReady: false,
      reason: 'auto mode resolves to real session handling; header mode must be explicit',
    },
  });
  assertDiagnosticItemShape(rootItems[3] as DiagnosticItem, {
    key: MATERIAL_ACCESS_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      provider: 'unconfigured',
      lookupConfigured: false,
      lookupProvider: 'unconfigured',
      safeUrlProviderConfigured: false,
      safeUrlProvider: 'unconfigured',
      realSafeUrlProviderConfigured: false,
      uploadTokenProvider: 'unconfigured',
      materialSessionProvider: 'unconfigured',
      productionReady: false,
      controlledRouteConfigured: false,
      authorizationBoundary: 'session-seam-only',
      returnsPrivateStorageFields: false,
      reason: 'real OSS safe URL provider is not configured yet',
    },
  });
  assertDiagnosticItemShape(rootItems[4] as DiagnosticItem, {
    key: RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: createRbacRoutePermissionMetadataDiagnostic(),
  });
}

async function runJobPostingPersistenceDiagnosticContract() {
  const memoryDiagnostic = createJobPostingPersistenceDiagnostic({
    prisma: undefined,
    env: {
      NUNYI_API_PERSISTENCE_MODE: 'memory',
    },
  });
  const memoryItem = await createJobPostingPersistenceDiagnosticProvider(memoryDiagnostic).collect();
  assertDiagnosticItemShape(memoryItem, {
    key: JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'memory',
      databaseUrlConfigured: false,
      runtimeProvider: 'memory',
      devFilePersistenceEnabled: false,
      prismaSeamProvider: 'none',
      productionReady: false,
      reason: 'persistence mode forces memory',
    },
  });

  const devFileDiagnostic = createJobPostingPersistenceDiagnostic({
    prisma: undefined,
    env: {
      NUNYI_API_PERSISTENCE_MODE: 'auto',
    },
  });
  const devFileItem = await createJobPostingPersistenceDiagnosticProvider(devFileDiagnostic).collect();
  assertDiagnosticItemShape(devFileItem, {
    key: JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'auto',
      databaseUrlConfigured: false,
      runtimeProvider: 'devFile',
      devFilePersistenceEnabled: true,
      prismaSeamProvider: 'none',
      productionReady: false,
      reason: 'DATABASE_URL is not configured; using local dev file persistence',
    },
  });

  const prismaSeamItem = await createJobPostingPersistenceDiagnosticProvider({
    mode: 'auto',
    databaseUrlConfigured: true,
    runtimeProvider: 'prisma',
    devFilePersistenceEnabled: false,
    prismaSeamProvider: 'prisma',
    productionReady: false,
    reason: 'Prisma job runtime UOW is enabled; production readiness still requires full auth, audit, and operational hardening',
  }).collect();
  assertDiagnosticItemShape(prismaSeamItem, {
    key: JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'auto',
      databaseUrlConfigured: true,
      runtimeProvider: 'prisma',
      devFilePersistenceEnabled: false,
      prismaSeamProvider: 'prisma',
      productionReady: false,
      reason: 'Prisma job runtime UOW is enabled; production readiness still requires full auth, audit, and operational hardening',
    },
  });

  assertNoForbiddenDiagnosticText([memoryItem, devFileItem, prismaSeamItem], [
    'postgresql://',
    'DATABASE_URL=',
    'routeKey',
    'permissionCode',
    'permissions',
    'roles',
    'token',
    'rawSession',
    'sessionRaw',
    'backendUrl',
  ]);
}

async function runSessionSourceDiagnosticContract() {
  const autoProvider = createSessionSourceDiagnosticProvider(createSessionSourceDiagnostic({ mode: 'auto' }));
  const autoItem = await autoProvider.collect();
  assertDiagnosticItemShape(autoItem, {
    key: SESSION_SOURCE_DIAGNOSTIC_KEY,
    status: 'failed',
    details: {
      mode: 'auto',
      adapter: 'real',
      source: 'unconfigured',
      fallbackEnabled: false,
      realSessionEnabled: false,
      realSessionSourceConfigured: false,
      productionReady: false,
      reason: 'auto mode resolves to real session handling; header mode must be explicit',
    },
  });

  const headerProvider = createSessionSourceDiagnosticProvider(createSessionSourceDiagnostic({ mode: 'header' }));
  assertDiagnosticItemShape(await headerProvider.collect(), {
    key: SESSION_SOURCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'header',
      adapter: 'header',
      source: 'header',
      fallbackEnabled: true,
      realSessionEnabled: false,
      productionReady: false,
      reason: 'header mode explicitly enables dev/test session fallback',
    },
  });

  const realProvider = createSessionSourceDiagnosticProvider(createSessionSourceDiagnostic({ mode: 'real' }));
  assertDiagnosticItemShape(await realProvider.collect(), {
    key: SESSION_SOURCE_DIAGNOSTIC_KEY,
    status: 'failed',
    details: {
      mode: 'real',
      adapter: 'real',
      source: 'unconfigured',
      fallbackEnabled: false,
      realSessionEnabled: false,
      realSessionSourceConfigured: false,
      productionReady: false,
      reason: 'real session source is not configured yet',
    },
  });

  const previousRuntimeSource = RuntimeAuthSessionSource.instance;
  let configuredRealItem: DiagnosticItem;
  try {
    new RuntimeAuthSessionSource(new AuthRepository(), new InMemoryRbacPermissionSource());
    configuredRealItem = await createSessionSourceDiagnosticProvider(
      createSessionSourceDiagnostic({ mode: 'real' }),
    ).collect();
    assertDiagnosticItemShape(configuredRealItem, {
      key: SESSION_SOURCE_DIAGNOSTIC_KEY,
      status: 'ok',
      details: {
        mode: 'real',
        adapter: 'real',
        source: 'signed_session',
        fallbackEnabled: false,
        realSessionEnabled: true,
        realSessionSourceConfigured: true,
        productionReady: false,
        reason: 'real session source reads bearer or cookie session credentials without header fallback',
      },
    });
  } finally {
    RuntimeAuthSessionSource.instance = previousRuntimeSource;
  }

  const diagnosticsText = JSON.stringify([
    autoItem,
    await headerProvider.collect(),
    await realProvider.collect(),
    configuredRealItem,
  ]);
  for (const forbidden of [
    'token',
    'accessToken',
    'refreshToken',
    'sessionSecret',
    'rawSession',
    'sessionRaw',
    'permissionConfig',
    'permissionRegistry',
    'permissionSet',
    'internalRoleMap',
    'rawPermissions',
    'rolePreset',
    'PLATFORM_HEADER_ROLE_PERMISSION_PRESETS',
    'LeadAssign',
    'LeadFollow',
    'AuditReview',
    'platform_admin',
    'service_staff',
    'service_supervisor',
    'roles',
    'permissions',
  ]) {
    assert.equal(
      diagnosticsText.includes(forbidden),
      false,
      `session source diagnostics must not include ${forbidden}`,
    );
  }
}

function runAuthErrorShapeLeakGuard() {
  const authErrorSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/auth-error-response.ts');
  const sessionAdapterSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/session-adapter.ts');
  const authorizationPolicySource = readWorkspaceFile(
    'apps/api/src/modules/foundation/auth/authorization-policy.ts',
  );

  assert.equal(
    authErrorSource.includes('ApiErrorResponseDto') &&
      authErrorSource.includes('createAuthErrorShape') &&
      authErrorSource.includes('createAuthHttpException'),
    true,
    'Foundation auth errors should use one structured response helper',
  );
  assert.equal(
    sessionAdapterSource.includes('AUTH_REAL_SESSION_SOURCE_UNCONFIGURED') &&
      sessionAdapterSource.includes('真实登录来源尚未配置'),
    true,
    'Real session source unconfigured state should keep a stable structured error boundary',
  );
  assert.equal(
    authorizationPolicySource.includes('AUTH_PERMISSION_DENIED') &&
      authorizationPolicySource.includes('getRequiredRoutePermissions'),
    true,
    'Permission denied should flow through route registry and the common auth error shape',
  );

  const errorSourceText = [authErrorSource, sessionAdapterSource, authorizationPolicySource].join('\n');
  for (const forbidden of [
    'accessToken',
    'refreshToken',
    'sessionSecret',
    'rawSession',
    'sessionRaw',
    'permissionConfig',
    'permissionRegistry',
    'permissionSet',
    'internalRoleMap',
    'rawPermissions',
  ]) {
    assert.equal(errorSourceText.includes(forbidden), false, `auth error source must not expose ${forbidden}`);
  }
}

async function runRbacRoutePermissionMetadataDiagnosticContract() {
  const diagnostic = createRbacRoutePermissionMetadataDiagnostic();

  assert.equal(diagnostic.routeCount >= 60, true);
  assert.deepEqual(diagnostic.surfaceCounts, {
    admin: 38,
    enterprise: 30,
    miniapp: 12,
  });
  assert.deepEqual(diagnostic.dataScopeCounts, {
    platform_global: 20,
    platform_audit_scope: 13,
    platform_lead_scope: 5,
    enterprise_company: 30,
    miniapp_self: 10,
    public: 2,
  });
  assert.deepEqual(diagnostic.runtimeEnforcedGapMatrix, {
    admin: {
      read: { runtimeEnforced: 23, registryOnly: 0 },
      write: { runtimeEnforced: 15, registryOnly: 0 },
    },
    enterprise: {
      read: { runtimeEnforced: 13, registryOnly: 0 },
      write: { runtimeEnforced: 17, registryOnly: 0 },
    },
    miniapp: {
      read: { runtimeEnforced: 6, registryOnly: 0 },
      write: { runtimeEnforced: 6, registryOnly: 0 },
    },
  });
  assert.deepEqual(diagnostic.gapCategoryCounts, {
    runtimeEnforced: 80,
    registryOnly: 0,
  });
  assert.deepEqual(diagnostic.runtimeEnforcementStageCounts, {
    runtime_enforced: 80,
    candidate: 0,
    registry_only: 0,
    blocked: 1,
  });
  assert.deepEqual(diagnostic.adminReadEnforcementReadiness, {
    candidate: 0,
    blocked: 1,
    runtimeEnforced: 10,
    productionReady: false,
  });
  assert.deepEqual(diagnostic.adminReadPromotionPreflight, {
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
      realPermissionSource: 0,
      routePermissionRegistry: 1,
      routePermissionWiring: 1,
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      structuredErrorShape: 1,
      materialPolicyBoundary: 1,
    },
    blockerCounts: {
      realPermissionSource: 1,
    },
    productionReady: false,
  });
  assert.deepEqual(diagnostic.realPermissionSourcePreflight, {
    configured: false,
    productionReady: false,
    evidenceCounts: {
      routeRegistry: 1,
      sessionSource: 1,
      policySource: 0,
      scopedDataSource: 1,
    },
    blockerCounts: {
      realPermissionSource: 1,
    },
    contractEvidence: false,
    managedConfigEvidence: false,
    managedConfigSchemaValid: false,
    externalBackendAdapterConfigured: false,
    source: 'unconfigured',
    exposesPermissionCodes: false,
    exposesRoleMappings: false,
    promotionChecklist: {
      productionReady: false,
      requiredEvidenceCounts: {
        managedPolicyConfig: 1,
        managedConfigSchema: 1,
        externalPermissionBackend: 1,
        promotionGuard: 1,
        safeDiagnostics: 1,
      },
      satisfiedEvidenceCounts: {
        managedPolicyConfig: 0,
        managedConfigSchema: 0,
        externalPermissionBackend: 0,
        promotionGuard: 1,
        safeDiagnostics: 1,
      },
      blockerCounts: {
        realPermissionBackend: 1,
      },
      localEvidenceOnly: false,
      managedConfigDelta: {
        productionReady: false,
        requiredEvidenceCounts: {
          managedConfigSource: 1,
          configIdentity: 1,
          managedConfigSchema: 1,
          externalBackendAdapter: 1,
          safeErrorShape: 1,
        },
        satisfiedEvidenceCounts: {
          managedConfigSource: 0,
          configIdentity: 0,
          managedConfigSchema: 0,
          externalBackendAdapter: 0,
          safeErrorShape: 1,
        },
        blockerCounts: {
          realPermissionBackend: 1,
        },
        narrowing: {
          productionReady: false,
          sourceStateCounts: {
            unconfigured: 1,
            invalidConfig: 0,
            localManagedConfig: 0,
            externalBackendMissing: 1,
          },
          remainingGapCounts: {
            realPermissionSource: 1,
            externalPermissionBackend: 1,
          },
          reason: 'policy source is unconfigured; provide a managed config source and external permission backend evidence before promotion',
        },
        reason: 'managed policy config schema is only adapter evidence; production promotion still requires an external permission backend',
      },
      backendAdapter: {
        productionReady: false,
        sourceStateCounts: {
          unconfigured: 1,
          invalidConfig: 0,
          localManagedConfig: 0,
          externalBackendMissing: 1,
        },
        evidenceCounts: {
          managedConfig: 0,
          backendAdapter: 0,
          safeDiagnostics: 1,
          productionBackendReady: 0,
        },
        blockerCounts: {
          productionBackendReady: 1,
        },
        reason: 'policy backend adapter is not configured; local managed config evidence is not a production permission backend',
      },
      reason: 'runtime promotion requires managed policy config and external permission backend evidence; local config evidence is not production evidence',
    },
    reason: 'production RBAC policy/config source is not configured yet',
  });
  assert.deepEqual(diagnostic.dataScopeEnforcementPreflight, {
    productionReady: false,
    requiredEvidenceCounts: {
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      leadActionScope: 1,
      enterpriseCompanyScope: 1,
      completeDataScopeEnforcement: 1,
    },
    satisfiedEvidenceCounts: {
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      leadActionScope: 1,
      enterpriseCompanyScope: 1,
      completeDataScopeEnforcement: 1,
    },
    blockerCounts: {
      completeDataScopeEnforcement: 0,
    },
    exposesRouteKeys: false,
    exposesSessionRaw: false,
    promotionChecklist: {
      productionReady: false,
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
        routeLevelRuntimeEnforcement: 1,
        platformReviewerScope: 1,
        enterpriseCompanyScope: 1,
        candidateSelfScope: 1,
        paginatedScopedQuery: 1,
        detailScopedQuery: 1,
        writeActionScopeConsistency: 1,
      },
      blockerCounts: {
        completeDataScopeEnforcement: 0,
      },
      routeLevelDelta: {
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
          adminReviewerScope: 1,
          enterpriseCompanyScope: 1,
          candidateSelfScope: 1,
          listScopeConsistency: 1,
          detailScopeConsistency: 1,
          writeActionScopeConsistency: 1,
        },
        blockerCounts: {
          completeDataScopeEnforcement: 0,
        },
        nextCandidateCounts: {
          adminReadFamily: 1,
          enterpriseCompanyFamily: 1,
          miniappSelfFamily: 1,
          writeActionFamily: 1,
        },
        reason: 'route-level data scope evidence covers platform reviewer, enterprise company, candidate self, and write-action families',
      },
      routeFamilyNarrowing: {
        productionReady: false,
        beforeCounts: {
          registryOnly: 0,
          runtimeEnforced: 80,
        },
        afterCounts: {
          runtimeEnforced: 80,
          promotionCandidateFamilies: 4,
          blockedFamilies: 0,
        },
        candidateEvidenceCounts: {
          adminDisabilityReadFamily: 1,
          enterpriseCompanyScopedFamily: 1,
          candidateSelfFamily: 1,
          writeActionConsistencyFamily: 1,
        },
        blockerCounts: {
          completeDataScopeEnforcement: 0,
        },
        reason: 'platform reviewer, enterprise company, candidate self, and write-action route families have reusable scope evidence',
      },
      hardening: {
        productionReady: false,
        evidenceCounts: {
          routeLevelEnforcement: 1,
          scopedQuery: 1,
          reviewerOrCompanyScope: 1,
          writeConsistency: 1,
          candidateSelfScope: 1,
        },
        routeFamilyCounts: {
          enforced: 4,
          gap: 0,
        },
        blockerCounts: {
          completeDataScopeEnforcement: 0,
        },
        reason: 'platform reviewer, enterprise company, candidate self, and write consistency are enforced at route and domain boundaries',
      },
      reason: 'route promotion requires candidate self scope, platform reviewer scope, enterprise company scope, scoped list/detail queries, and write action scope consistency',
    },
    reason: 'platform reviewer, enterprise company, candidate self, and write-action scopes are enforced at route and domain boundaries; production session promotion remains separate',
  });
  assert.deepEqual(diagnostic.auditLogPreflight, {
    productionReady: false,
    requiredEvidenceCounts: {
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    satisfiedEvidenceCounts: {
      auditReviewActions: 0,
      materialViewActions: 0,
      leadWriteActions: 0,
      enterpriseApplicationInterviewActions: 0,
    },
    blockerCounts: {
      foundationAuditLog: 1,
    },
    exposesUserPrivacy: false,
    exposesSessionRaw: false,
    exposesBusinessPayload: false,
    promotionChecklist: {
      productionReady: false,
      requiredEvidenceCounts: {
        productionWriter: 1,
        auditReviewActions: 1,
        materialViewActions: 1,
        leadWriteActions: 1,
        enterpriseApplicationInterviewActions: 1,
        structuredErrorShape: 1,
      },
      satisfiedEvidenceCounts: {
        productionWriter: 0,
        auditReviewActions: 0,
        materialViewActions: 0,
        leadWriteActions: 0,
        enterpriseApplicationInterviewActions: 0,
        structuredErrorShape: 1,
      },
      blockerCounts: {
        foundationAuditLog: 1,
      },
      writerDelta: {
        productionReady: false,
        requiredEvidenceCounts: {
          eventEnvelopeSchema: 1,
          actionCategoryCoverage: 1,
          productionWriter: 1,
          safeErrorShape: 1,
        },
        satisfiedEvidenceCounts: {
          eventEnvelopeSchema: 0,
          actionCategoryCoverage: 0,
          productionWriter: 0,
          safeErrorShape: 1,
        },
        blockerCounts: {
          foundationAuditLog: 1,
        },
        reason: 'audit-log delta has a safe event envelope and action categories; production writer remains unconfigured',
      },
      writerNarrowing: {
        productionReady: false,
        sinkConfigured: false,
        productionSinkConfigured: false,
        eventEnvelopeEvidence: true,
        actionCategoryCoverage: true,
        blockerCounts: {
          foundationAuditLog: 1,
        },
        reason: 'audit-log event envelope and action categories are narrowed; production sink remains unconfigured',
      },
      productionWriterSeam: {
        productionReady: false,
        evidenceCounts: {
          productionAdapter: 0,
          eventEnvelopeSchema: 0,
          actionCategoryCoverage: 0,
          durableSink: 0,
          safeDiagnostics: 1,
        },
        blockerCounts: {
          foundationAuditLog: 1,
        },
        reason: 'audit-log production writer seam has a safe adapter envelope but durable production sink remains unconfigured',
      },
      reason: 'runtime promotion requires a configured audit-log writer and coverage for review, material view, lead write, and enterprise application/interview actions',
    },
    reason: 'foundation audit-log production writer is not configured; diagnostics expose only readiness counts',
  });
  const localTestPolicySourceDiagnostic = createProductionPolicySourceDiagnostic({
    configured: true,
    source: 'local_test_config',
    contractEvidence: true,
    managedConfigEvidence: false,
    reason: 'local test policy source proves the port contract only; production RBAC still needs a managed policy/config source',
  });
  const localTestDiagnostic = createRbacRoutePermissionMetadataDiagnostic(localTestPolicySourceDiagnostic);
  assert.equal(localTestDiagnostic.realPermissionSourcePreflight.configured, true);
  assert.equal(localTestDiagnostic.realPermissionSourcePreflight.productionReady, false);
  assert.equal(localTestDiagnostic.realPermissionSourcePreflight.evidenceCounts.policySource, 1);
  assert.equal(localTestDiagnostic.realPermissionSourcePreflight.blockerCounts.realPermissionSource, 0);
  assert.equal(localTestDiagnostic.realPermissionSourcePreflight.contractEvidence, true);
  assert.equal(localTestDiagnostic.realPermissionSourcePreflight.managedConfigEvidence, false);
  assert.equal(localTestDiagnostic.realPermissionSourcePreflight.promotionChecklist.productionReady, false);
  assert.equal(localTestDiagnostic.realPermissionSourcePreflight.promotionChecklist.satisfiedEvidenceCounts.managedPolicyConfig, 0);
  assert.equal(localTestDiagnostic.realPermissionSourcePreflight.promotionChecklist.blockerCounts.realPermissionBackend, 1);
  assert.equal(localTestDiagnostic.adminReadPromotionPreflight.satisfiedEvidenceCounts.realPermissionSource, 1);
  assert.equal(localTestDiagnostic.adminReadPromotionPreflight.productionReady, false);
  assert.equal(localTestDiagnostic.dataScopeEnforcementPreflight.productionReady, false);
  assert.equal(localTestDiagnostic.auditLogPreflight.productionReady, false);
  assert.equal(localTestDiagnostic.runtimeEnforcedCounts.total, 80);
  const scopedEvidenceDiagnostic = createRbacRoutePermissionMetadataDiagnostic(
    createProductionPolicySourceDiagnostic(),
    createDataScopeRuntimeEvidenceDiagnostic(),
    createAuditLogWriterDiagnostic(),
  );
  assert.equal(scopedEvidenceDiagnostic.dataScopeEnforcementPreflight.satisfiedEvidenceCounts.enterpriseCompanyScope, 1);
  assert.equal(scopedEvidenceDiagnostic.dataScopeEnforcementPreflight.satisfiedEvidenceCounts.completeDataScopeEnforcement, 1);
  assert.equal(scopedEvidenceDiagnostic.dataScopeEnforcementPreflight.blockerCounts.completeDataScopeEnforcement, 0);
  const managedLocalDiagnostic = createRbacRoutePermissionMetadataDiagnostic(
    new ManagedLocalProductionPolicySource().getDiagnostic(),
  );
  assertRbacProductionBlockerSummary(managedLocalDiagnostic, {
    runtimeEnforced: 80,
    realPermissionBackend: 1,
    completeDataScopeEnforcement: 0,
    foundationAuditLog: 1,
  });
  assert.deepEqual({
    source: managedLocalDiagnostic.realPermissionSourcePreflight.source,
    configured: managedLocalDiagnostic.realPermissionSourcePreflight.configured,
    contractEvidence: managedLocalDiagnostic.realPermissionSourcePreflight.contractEvidence,
    managedConfigEvidence: managedLocalDiagnostic.realPermissionSourcePreflight.managedConfigEvidence,
    productionReady: managedLocalDiagnostic.realPermissionSourcePreflight.productionReady,
    policySource: managedLocalDiagnostic.realPermissionSourcePreflight.evidenceCounts.policySource,
    promotionReady: managedLocalDiagnostic.realPermissionSourcePreflight.promotionChecklist.productionReady,
    managedPolicyConfig: managedLocalDiagnostic.realPermissionSourcePreflight.promotionChecklist.satisfiedEvidenceCounts.managedPolicyConfig,
    realPermissionBackend: managedLocalDiagnostic.realPermissionSourcePreflight.promotionChecklist.blockerCounts.realPermissionBackend,
  }, {
    source: 'managed_local_config',
    configured: true,
    contractEvidence: true,
    managedConfigEvidence: true,
    productionReady: false,
    policySource: 1,
    promotionReady: false,
    managedPolicyConfig: 1,
    realPermissionBackend: 1,
  });
  assert.deepEqual(diagnostic.runtimeEnforcedCounts, {
    total: 80,
    bySurface: {
      admin: 38,
      enterprise: 30,
      miniapp: 12,
    },
  });
  assert.equal(diagnostic.exposesPermissionCodes, false);
  assert.equal(diagnostic.exposesRoleMappings, false);
  assert.equal(diagnostic.productionReady, false);

  const provider = createRbacRoutePermissionMetadataDiagnosticProvider();
  assertDiagnosticItemShape(await provider.collect(), {
    key: RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: diagnostic,
  });

  const diagnosticText = JSON.stringify(await provider.collect());
  for (const forbidden of [
    'LeadAssign',
    'LeadFollow',
    'AuditReview',
    'JobPublish',
    'ApplicationUpdateStatus',
    'RbacManage',
    'platform_admin',
    'service_staff',
    'service_supervisor',
    'enterprise_admin',
    'enterprise_hr',
    'token',
    'rawSession',
    'permissionConfig',
    'internalRoleMap',
    'permissions',
    'roles',
    'permissionCode',
    'roleMapping',
    'routeKey',
    'auditTaskId',
    'materialId',
    'lead-demo',
    'candidateUserId',
    'admin.applicationLeads.assign',
    'admin.disabilityCertification.tasks.list',
    'admin.disabilityCertification.tasks.detail',
    'admin.disabilityCertification.logs',
    'admin.disabilityCertification.statusHistory',
    'materials/:materialId/admin',
    'enterprise.jobs.submit',
    'miniapp.disabilityCertification.submit',
    'x-admin-session-account-id',
    'reviewerAccountIds',
    'storageRef',
  ]) {
    assert.equal(
      diagnosticText.includes(forbidden),
      false,
      `RBAC route metadata diagnostics must not include ${forbidden}`,
    );
  }
}

function runProductionPolicySourceContract() {
  const unconfigured = new UnconfiguredProductionPolicySource();
  assert.deepEqual(unconfigured.getDiagnostic(), {
    configured: false,
    source: 'unconfigured',
    contractEvidence: false,
    managedConfigEvidence: false,
    externalBackendEvidence: false,
    managedConfigSchemaValid: false,
    managedConfigSource: 'none',
    managedConfigSourceConfigured: false,
    managedConfigIdentityPresent: false,
    externalBackendAdapterConfigured: false,
    realPermissionBackendConfigured: false,
    productionBackendReady: false,
    exposesPolicyPayload: false,
    productionReady: false,
    exposesPermissionCodes: false,
    exposesRoleMappings: false,
    reason: 'production RBAC policy/config source is not configured yet',
  });
  assert.throws(
    () => unconfigured.requireConfigured(),
    (error: unknown) => {
      assert.equal((error as { status?: number }).status, 503);
      assertNoForbiddenDiagnosticText(error, [
        'LeadAssign',
        'AuditReview',
        'platform_admin',
        'permissionCode',
        'roleMapping',
        'rawSession',
        'token',
      ]);

      return true;
    },
  );

  const localTest = new LocalTestProductionPolicySource();
  assert.deepEqual(localTest.getDiagnostic(), {
    configured: true,
    source: 'local_test_config',
    contractEvidence: true,
    managedConfigEvidence: false,
    externalBackendEvidence: false,
    managedConfigSchemaValid: false,
    managedConfigSource: 'none',
    managedConfigSourceConfigured: false,
    managedConfigIdentityPresent: false,
    externalBackendAdapterConfigured: false,
    realPermissionBackendConfigured: false,
    productionBackendReady: false,
    exposesPolicyPayload: false,
    productionReady: false,
    exposesPermissionCodes: false,
    exposesRoleMappings: false,
    reason: 'local test policy source proves the port contract only; production RBAC still needs a managed policy/config source',
  });
  assert.doesNotThrow(() => localTest.requireConfigured());

  const managedLocal = new ManagedLocalProductionPolicySource();
  assert.deepEqual(managedLocal.getDiagnostic(), {
    configured: true,
    source: 'managed_local_config',
    contractEvidence: true,
    managedConfigEvidence: true,
    externalBackendEvidence: false,
    managedConfigSchemaValid: false,
    managedConfigSource: 'none',
    managedConfigSourceConfigured: false,
    managedConfigIdentityPresent: false,
    externalBackendAdapterConfigured: false,
    realPermissionBackendConfigured: false,
    productionBackendReady: false,
    exposesPolicyPayload: false,
    productionReady: false,
    exposesPermissionCodes: false,
    exposesRoleMappings: false,
    reason: 'managed local policy source proves config adapter wiring only; production RBAC still needs a real permission backend',
  });
  assert.doesNotThrow(() => managedLocal.requireConfigured());

  assert.equal(createProductionPolicySource({}).getDiagnostic().configured, false);
  assert.equal(
    createProductionPolicySource({ [PRODUCTION_POLICY_SOURCE_MODE_ENV]: 'local_test_config' }).getDiagnostic().contractEvidence,
    true,
  );
  assert.equal(
    createProductionPolicySource({ [PRODUCTION_POLICY_SOURCE_MODE_ENV]: 'managed_local_config' }).getDiagnostic().managedConfigEvidence,
    true,
  );
  const managedConfigSource = createProductionPolicySource({
    [PRODUCTION_POLICY_SOURCE_MODE_ENV]: 'managed_local_config',
    [PRODUCTION_POLICY_MANAGED_CONFIG_ENV]: JSON.stringify({
      version: 1,
      sourceId: 'env-config-smoke',
      externalBackendConfigured: false,
    }),
  }).getDiagnostic();
  assert.deepEqual({
    managedConfigEvidence: managedConfigSource.managedConfigEvidence,
    managedConfigSchemaValid: managedConfigSource.managedConfigSchemaValid,
    managedConfigSource: managedConfigSource.managedConfigSource,
    externalBackendAdapterConfigured: managedConfigSource.externalBackendAdapterConfigured,
    productionBackendReady: managedConfigSource.productionBackendReady,
    externalBackendEvidence: managedConfigSource.externalBackendEvidence,
    exposesPolicyPayload: managedConfigSource.exposesPolicyPayload,
    productionReady: managedConfigSource.productionReady,
  }, {
    managedConfigEvidence: true,
    managedConfigSchemaValid: true,
    managedConfigSource: 'env',
    externalBackendAdapterConfigured: false,
    productionBackendReady: false,
    externalBackendEvidence: false,
    exposesPolicyPayload: false,
    productionReady: false,
  });
  assert.deepEqual(parseProductionPolicyManagedConfig('{"version":1,"sourceId":"local-managed-policy","externalBackendConfigured":false}'), {
    valid: true,
    managedPolicyConfig: true,
    externalPermissionBackend: false,
    source: 'env',
    sourceId: 'local-managed-policy',
  });
  assert.deepEqual(parseProductionPolicyManagedConfig('{"version":1,"sourceId":"local-managed-policy","externalBackendConfigured":true}'), {
    valid: true,
    managedPolicyConfig: true,
    externalPermissionBackend: true,
    source: 'env',
    sourceId: 'local-managed-policy',
  });
  assert.deepEqual(createProductionPolicySourceFromConfig({
    version: 1,
    sourceId: 'object-config-smoke',
    externalBackendConfigured: true,
  }).getDiagnostic(), {
    configured: true,
    source: 'managed_local_config',
    contractEvidence: true,
    managedConfigEvidence: true,
    externalBackendEvidence: false,
    managedConfigSchemaValid: true,
    managedConfigSource: 'config_object',
    managedConfigSourceConfigured: true,
    managedConfigIdentityPresent: true,
    externalBackendAdapterConfigured: true,
    realPermissionBackendConfigured: false,
    productionBackendReady: false,
    exposesPolicyPayload: false,
    productionReady: false,
    exposesPermissionCodes: false,
    exposesRoleMappings: false,
    reason: 'managed local policy source parsed config object evidence; external permission backend is still not wired',
  });
  const policyConfigDir = mkdtempSync(join(tmpdir(), 'nuanyi-policy-source-'));
  const policyConfigFile = join(policyConfigDir, 'managed-policy.json');
  writeFileSync(policyConfigFile, JSON.stringify({
    version: 1,
    sourceId: 'file-config-smoke',
    externalBackendConfigured: false,
  }));
  const fileManagedConfigSource = createProductionPolicySource({
    [PRODUCTION_POLICY_SOURCE_MODE_ENV]: 'managed_local_config',
    [PRODUCTION_POLICY_MANAGED_CONFIG_FILE_ENV]: policyConfigFile,
  }).getDiagnostic();
  assert.deepEqual({
    managedConfigSource: fileManagedConfigSource.managedConfigSource,
    managedConfigSchemaValid: fileManagedConfigSource.managedConfigSchemaValid,
    managedConfigSourceConfigured: fileManagedConfigSource.managedConfigSourceConfigured,
    managedConfigIdentityPresent: fileManagedConfigSource.managedConfigIdentityPresent,
    externalBackendAdapterConfigured: fileManagedConfigSource.externalBackendAdapterConfigured,
    realPermissionBackendConfigured: fileManagedConfigSource.realPermissionBackendConfigured,
    productionBackendReady: fileManagedConfigSource.productionBackendReady,
    productionReady: fileManagedConfigSource.productionReady,
  }, {
    managedConfigSource: 'file',
    managedConfigSchemaValid: true,
    managedConfigSourceConfigured: true,
    managedConfigIdentityPresent: true,
    externalBackendAdapterConfigured: false,
    realPermissionBackendConfigured: false,
    productionBackendReady: false,
    productionReady: false,
  });
  const backendEvidence = createProductionPolicySource({
    [PRODUCTION_POLICY_SOURCE_MODE_ENV]: 'managed_local_config',
    [PRODUCTION_POLICY_MANAGED_CONFIG_ENV]: JSON.stringify({
      version: 1,
      sourceId: 'env-config-smoke',
      externalBackendConfigured: true,
    }),
    [PRODUCTION_POLICY_BACKEND_EVIDENCE_ENV]: JSON.stringify({
      version: 1,
      backendConfigured: true,
      productionReady: false,
    }),
  }).getDiagnostic();
  assert.deepEqual({
    managedConfigSchemaValid: backendEvidence.managedConfigSchemaValid,
    externalBackendAdapterConfigured: backendEvidence.externalBackendAdapterConfigured,
    externalBackendEvidence: backendEvidence.externalBackendEvidence,
    realPermissionBackendConfigured: backendEvidence.realPermissionBackendConfigured,
    productionBackendReady: backendEvidence.productionBackendReady,
    productionReady: backendEvidence.productionReady,
    exposesPermissionCodes: backendEvidence.exposesPermissionCodes,
    exposesRoleMappings: backendEvidence.exposesRoleMappings,
  }, {
    managedConfigSchemaValid: true,
    externalBackendAdapterConfigured: true,
    externalBackendEvidence: true,
    realPermissionBackendConfigured: true,
    productionBackendReady: false,
    productionReady: false,
    exposesPermissionCodes: false,
    exposesRoleMappings: false,
  });
  assert.deepEqual(evaluateProductionPolicyBackendAdapter(backendEvidence), {
    productionReady: false,
    sourceStateCounts: {
      unconfigured: 0,
      invalidConfig: 0,
      localManagedConfig: 1,
      externalBackendMissing: 0,
    },
    evidenceCounts: {
      managedConfig: 1,
      backendAdapter: 1,
      safeDiagnostics: 1,
      productionBackendReady: 0,
    },
    blockerCounts: {
      productionBackendReady: 1,
    },
    reason: 'policy backend adapter evidence is present but production backend readiness is not verified',
  });
  assert.deepEqual(createProductionPolicySourceFromBackendEvidence({
    version: 1,
    backendConfigured: true,
    productionReady: false,
  }).getDiagnostic().productionBackendReady, false);
  assert.throws(
    () => parseProductionPolicyManagedConfig('{"permissionCodes":["AuditReview"],"roles":["platform_admin"]}'),
    (error: unknown) => {
      assert.equal((error as { status?: number }).status, 503);
      assertNoForbiddenDiagnosticText(error, [
        'AuditReview',
        'platform_admin',
        'permissionCodes',
        'roles',
        'rawSession',
        'token',
      ]);

      return true;
    },
  );
  assert.deepEqual(evaluateManagedPolicyConfigAdapterDelta(managedConfigSource), {
    productionReady: false,
    requiredEvidenceCounts: {
      managedConfigSource: 1,
      configIdentity: 1,
      managedConfigSchema: 1,
      externalBackendAdapter: 1,
      safeErrorShape: 1,
    },
    satisfiedEvidenceCounts: {
      managedConfigSource: 1,
      configIdentity: 1,
      managedConfigSchema: 1,
      externalBackendAdapter: 0,
      safeErrorShape: 1,
    },
    blockerCounts: {
      realPermissionBackend: 1,
    },
    reason: 'managed policy config schema is only adapter evidence; production promotion still requires an external permission backend',
  });
  assert.deepEqual(evaluateProductionPolicyPromotionGuard(managedLocal.getDiagnostic()), {
    canPromote: false,
    requiredEvidenceCounts: {
      managedPolicyConfig: 1,
      managedConfigSchema: 1,
      externalPermissionBackend: 1,
    },
    satisfiedEvidenceCounts: {
      managedPolicyConfig: 1,
      managedConfigSchema: 0,
      externalPermissionBackend: 0,
    },
    blockerCounts: {
      realPermissionBackend: 1,
    },
    reason: 'runtime promotion requires managed policy config and external permission backend evidence; local config evidence is not production evidence',
  });
}

async function runAuditLogWriterContract() {
  const writer = new UnconfiguredAuditLogWriter();
  assert.deepEqual(writer.getDiagnostic(), {
    configured: false,
    productionReady: false,
    requiredEvidenceCounts: {
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    satisfiedEvidenceCounts: {
      auditReviewActions: 0,
      materialViewActions: 0,
      leadWriteActions: 0,
      enterpriseApplicationInterviewActions: 0,
    },
    blockerCounts: {
      foundationAuditLog: 1,
    },
    sinkConfigured: false,
    productionSinkConfigured: false,
    eventEnvelopeEvidence: false,
    actionCategoryCoverage: false,
    exposesUserPrivacy: false,
    exposesSessionRaw: false,
    exposesBusinessPayload: false,
    reason: 'foundation audit-log production writer is not configured; diagnostics expose only readiness counts',
  });
  assert.deepEqual(await writer.write({ category: 'leadWriteActions' }), {
    accepted: false,
    degraded: true,
    reason: 'foundation audit-log production writer is not configured',
  });
  assert.deepEqual(evaluateAuditLogActionCoverageGuard(writer.getDiagnostic()), {
    canPromote: false,
    requiredEvidenceCounts: {
      productionWriter: 1,
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    satisfiedEvidenceCounts: {
      productionWriter: 0,
      auditReviewActions: 0,
      materialViewActions: 0,
      leadWriteActions: 0,
      enterpriseApplicationInterviewActions: 0,
    },
    blockerCounts: {
      foundationAuditLog: 1,
    },
    reason: 'runtime promotion requires a configured audit-log writer and coverage for review, material view, lead write, and enterprise application/interview actions',
  });
  const materialEnvelope = createAuditLogWriteEventEnvelope({ category: 'materialViewActions' });
  assert.match(materialEnvelope.operatedAt, /^\d{4}-\d{2}-\d{2}T/);
  assert.deepEqual({ ...materialEnvelope, operatedAt: '<iso>' }, {
    category: 'materialViewActions',
    schemaVersion: 1,
    correlationIdPresent: false,
    operatedAt: '<iso>',
    containsUserPrivacy: false,
    containsSessionRaw: false,
    containsBusinessPayload: false,
  });
  assert.deepEqual(evaluateAuditLogWriterDeltaGuard(writer.getDiagnostic()), {
    productionReady: false,
    requiredEvidenceCounts: {
      eventEnvelopeSchema: 1,
      actionCategoryCoverage: 1,
      productionWriter: 1,
      safeErrorShape: 1,
    },
    satisfiedEvidenceCounts: {
      eventEnvelopeSchema: 0,
      actionCategoryCoverage: 0,
      productionWriter: 0,
      safeErrorShape: 1,
    },
    blockerCounts: {
      foundationAuditLog: 1,
    },
    reason: 'audit-log delta has a safe event envelope and action categories; production writer remains unconfigured',
  });
  const productionAdapter = new ProductionAuditLogWriterAdapter();
  assert.deepEqual(productionAdapter.getDiagnostic(), {
    configured: true,
    productionReady: false,
    requiredEvidenceCounts: {
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    satisfiedEvidenceCounts: {
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    blockerCounts: {
      foundationAuditLog: 1,
    },
    sinkConfigured: true,
    productionSinkConfigured: false,
    eventEnvelopeEvidence: true,
    actionCategoryCoverage: true,
    exposesUserPrivacy: false,
    exposesSessionRaw: false,
    exposesBusinessPayload: false,
    reason: 'production audit-log writer adapter is replaceable but no durable production sink is configured',
  });
  assert.deepEqual(await productionAdapter.write({
    category: 'auditReviewActions',
    correlationId: 'corr-production-1',
    actorKind: 'admin',
    resourceKind: 'auditTask',
    action: 'review',
    outcome: 'accepted',
  }), {
    accepted: false,
    degraded: true,
    reason: 'audit-log production writer adapter has no durable sink configured',
  });
  const productionEnvelopes = productionAdapter.listEnvelopes();
  assert.equal(Array.isArray(productionEnvelopes), true);
  assert.match(productionEnvelopes[0]?.operatedAt ?? '', /^\d{4}-\d{2}-\d{2}T/);
  assert.deepEqual(productionEnvelopes.map((item) => ({ ...item, operatedAt: '<iso>' })), [{
    category: 'auditReviewActions',
    schemaVersion: 1,
    correlationIdPresent: true,
    actorKind: 'admin',
    resourceKind: 'auditTask',
    action: 'review',
    outcome: 'accepted',
    operatedAt: '<iso>',
    containsUserPrivacy: false,
    containsSessionRaw: false,
    containsBusinessPayload: false,
  }]);
  assert.deepEqual(evaluateAuditLogProductionWriterSeam(productionAdapter.getDiagnostic()), {
    productionReady: false,
    evidenceCounts: {
      productionAdapter: 1,
      eventEnvelopeSchema: 1,
      actionCategoryCoverage: 1,
      durableSink: 0,
      safeDiagnostics: 1,
    },
    blockerCounts: {
      foundationAuditLog: 1,
    },
    reason: 'audit-log production writer seam has a safe adapter envelope but durable production sink remains unconfigured',
  });
  const inProcessWriter = new InProcessAuditLogWriter();
  assert.deepEqual(inProcessWriter.getDiagnostic(), {
    configured: true,
    productionReady: false,
    requiredEvidenceCounts: {
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    satisfiedEvidenceCounts: {
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    blockerCounts: {
      foundationAuditLog: 1,
    },
    sinkConfigured: true,
    productionSinkConfigured: false,
    eventEnvelopeEvidence: true,
    actionCategoryCoverage: true,
    exposesUserPrivacy: false,
    exposesSessionRaw: false,
    exposesBusinessPayload: false,
    reason: 'in-process audit-log sink records safe envelopes only; production audit-log writer is still not configured',
  });
  for (const [category, correlationId] of [
    ['auditReviewActions', 'corr-review-1'],
    ['materialViewActions', 'corr-material-1'],
    ['leadWriteActions', 'corr-lead-1'],
    ['enterpriseApplicationInterviewActions', 'corr-contract-1'],
  ] as const) {
    assert.deepEqual(await inProcessWriter.write({ category, correlationId }), {
      accepted: true,
      degraded: true,
      reason: 'audit-log event accepted by in-process sink; production audit-log writer is not configured',
    });
  }
  const inProcessEnvelopes = inProcessWriter.listEnvelopes();
  assert.equal(inProcessEnvelopes.every((item) => /^\d{4}-\d{2}-\d{2}T/.test(item.operatedAt)), true);
  assert.deepEqual(inProcessEnvelopes.map((item) => ({ ...item, operatedAt: '<iso>' })), [
    {
      category: 'auditReviewActions',
      schemaVersion: 1,
      correlationIdPresent: true,
      operatedAt: '<iso>',
      containsUserPrivacy: false,
      containsSessionRaw: false,
      containsBusinessPayload: false,
    },
    {
      category: 'materialViewActions',
      schemaVersion: 1,
      correlationIdPresent: true,
      operatedAt: '<iso>',
      containsUserPrivacy: false,
      containsSessionRaw: false,
      containsBusinessPayload: false,
    },
    {
      category: 'leadWriteActions',
      schemaVersion: 1,
      correlationIdPresent: true,
      operatedAt: '<iso>',
      containsUserPrivacy: false,
      containsSessionRaw: false,
      containsBusinessPayload: false,
    },
    {
      category: 'enterpriseApplicationInterviewActions',
      schemaVersion: 1,
      correlationIdPresent: true,
      operatedAt: '<iso>',
      containsUserPrivacy: false,
      containsSessionRaw: false,
      containsBusinessPayload: false,
    },
  ]);
}

function runDataScopeRuntimeEvidenceContract() {
  const evidence = new LocalDataScopeRuntimeEvidence();
  assert.deepEqual(evidence.getDiagnostic(), {
    productionReady: false,
    requiredEvidenceCounts: {
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      leadActionScope: 1,
      enterpriseCompanyScope: 1,
      completeDataScopeEnforcement: 1,
    },
    satisfiedEvidenceCounts: {
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      leadActionScope: 1,
      enterpriseCompanyScope: 1,
      completeDataScopeEnforcement: 1,
    },
    blockerCounts: {
      completeDataScopeEnforcement: 0,
    },
    exposesRouteKeys: false,
    exposesSessionRaw: false,
    reason: 'platform reviewer, enterprise company, candidate self, and write-action scopes are enforced at route and domain boundaries; production session promotion remains separate',
  });
  assert.deepEqual(evaluateDataScopeRoutePromotionGuard(evidence.getDiagnostic()), {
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
      platformReviewerScope: 1,
      enterpriseCompanyScope: 1,
      candidateSelfScope: 1,
      paginatedScopedQuery: 1,
      detailScopedQuery: 1,
      writeActionScopeConsistency: 1,
    },
    blockerCounts: {
      completeDataScopeEnforcement: 0,
    },
    reason: 'route promotion requires candidate self scope, platform reviewer scope, enterprise company scope, scoped list/detail queries, and write action scope consistency',
  });
  assert.deepEqual(evaluateDataScopeEnforcementDeltaGuard(evidence.getDiagnostic()), {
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
      adminReviewerScope: 1,
      enterpriseCompanyScope: 1,
      candidateSelfScope: 1,
      listScopeConsistency: 1,
      detailScopeConsistency: 1,
      writeActionScopeConsistency: 1,
    },
    blockerCounts: {
      completeDataScopeEnforcement: 0,
    },
    nextCandidateCounts: {
      adminReadFamily: 1,
      enterpriseCompanyFamily: 1,
      miniappSelfFamily: 1,
      writeActionFamily: 1,
    },
    reason: 'route-level data scope evidence covers platform reviewer, enterprise company, candidate self, and write-action families',
  });
  assert.deepEqual(evaluateDataScopeEnforcementHardening(evidence.getDiagnostic(), {
    enforcedRouteFamilies: 4,
    gapRouteFamilies: 0,
  }), {
    productionReady: false,
    evidenceCounts: {
      routeLevelEnforcement: 1,
      scopedQuery: 1,
      reviewerOrCompanyScope: 1,
      writeConsistency: 1,
      candidateSelfScope: 1,
    },
    routeFamilyCounts: {
      enforced: 4,
      gap: 0,
    },
    blockerCounts: {
      completeDataScopeEnforcement: 0,
    },
    reason: 'platform reviewer, enterprise company, candidate self, and write consistency are enforced at route and domain boundaries',
  });
  assert.deepEqual(evaluateRouteFamilyDataScopeNarrowing(evidence.getDiagnostic()), {
    productionReady: false,
    beforeCounts: {
      registryOnly: 60,
      runtimeEnforced: 4,
    },
    afterCounts: {
      runtimeEnforced: 4,
      promotionCandidateFamilies: 4,
      blockedFamilies: 0,
    },
    candidateEvidenceCounts: {
      adminDisabilityReadFamily: 1,
      enterpriseCompanyScopedFamily: 1,
      candidateSelfFamily: 1,
      writeActionConsistencyFamily: 1,
    },
    blockerCounts: {
      completeDataScopeEnforcement: 0,
    },
    reason: 'platform reviewer, enterprise company, candidate self, and write-action route families have reusable scope evidence',
  });
  assert.equal(evaluateDataScopeRoutePromotionGuard(evidence.getDiagnostic(), 1).satisfiedEvidenceCounts.routeLevelRuntimeEnforcement, 1);
  assert.deepEqual(evaluateRouteFamilyDataScopeNarrowing(evidence.getDiagnostic(), {
    registryOnly: 0,
    runtimeEnforced: 67,
  }), {
    productionReady: false,
    beforeCounts: {
      registryOnly: 0,
      runtimeEnforced: 67,
    },
    afterCounts: {
      runtimeEnforced: 67,
      promotionCandidateFamilies: 4,
      blockedFamilies: 0,
    },
    candidateEvidenceCounts: {
      adminDisabilityReadFamily: 1,
      enterpriseCompanyScopedFamily: 1,
      candidateSelfFamily: 1,
      writeActionConsistencyFamily: 1,
    },
    blockerCounts: {
      completeDataScopeEnforcement: 0,
    },
    reason: 'platform reviewer, enterprise company, candidate self, and write-action route families have reusable scope evidence',
  });
}

async function runMaterialAccessDiagnosticContract() {
  const devProvider = createMaterialAccessDiagnosticProvider(createMaterialAccessDiagnostic({ provider: 'dev' }));
  assertDiagnosticItemShape(await devProvider.collect(), {
    key: MATERIAL_ACCESS_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      provider: 'dev',
      lookupConfigured: false,
      lookupProvider: 'unconfigured',
      safeUrlProviderConfigured: true,
      safeUrlProvider: 'dev',
      realSafeUrlProviderConfigured: false,
      uploadTokenProvider: 'dev',
      materialSessionProvider: 'dev',
      productionReady: false,
      controlledRouteConfigured: true,
      authorizationBoundary: 'session-seam-only',
      returnsPrivateStorageFields: false,
      reason: 'dev material access serves prevalidated public display URLs through a controlled route; real OSS safe URL, upload token, and material session providers are not configured',
    },
  });

  const unconfiguredProvider = createMaterialAccessDiagnosticProvider(createMaterialAccessDiagnostic({
    provider: 'unconfigured',
  }));
  assertDiagnosticItemShape(await unconfiguredProvider.collect(), {
    key: MATERIAL_ACCESS_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      provider: 'unconfigured',
      lookupConfigured: false,
      lookupProvider: 'unconfigured',
      safeUrlProviderConfigured: false,
      safeUrlProvider: 'unconfigured',
      realSafeUrlProviderConfigured: false,
      uploadTokenProvider: 'unconfigured',
      materialSessionProvider: 'unconfigured',
      productionReady: false,
      controlledRouteConfigured: false,
      authorizationBoundary: 'session-seam-only',
      returnsPrivateStorageFields: false,
      reason: 'real OSS safe URL provider is not configured yet',
    },
  });

  const diagnosticText = JSON.stringify(await unconfiguredProvider.collect());
  for (const forbidden of ['objectKey', 'bucket', 'signedUrl', 'secret', 'internalPath', 'storageRef', 'materialId']) {
    assert.equal(diagnosticText.includes(forbidden), false, `material access diagnostics must not include ${forbidden}`);
  }
}

function runFoundationDependencyContract() {
  const diagnosticsDirectory = readWorkspaceDirectory('apps/api/src/modules/foundation/diagnostics');
  const diagnosticsSources = listTypeScriptFiles(diagnosticsDirectory).map((filePath) => readFileSync(filePath, 'utf8'));
  const healthControllerSource = readWorkspaceFile('apps/api/src/modules/foundation/health/health.controller.ts');
  const appDiagnosticsSource = readWorkspaceFile('apps/api/src/app.diagnostics.ts');
  const appModuleSource = readWorkspaceFile('apps/api/src/app.module.ts');

  for (const source of diagnosticsSources) {
    assert.equal(source.includes('modules/domain'), false);
    assert.equal(source.includes('../domain'), false);
  }

  assert.equal(healthControllerSource.includes('modules/domain'), false);
  assert.equal(healthControllerSource.includes('../domain'), false);
  assert.equal(healthControllerSource.includes('DIAGNOSTIC_REGISTRY'), true);
  assert.equal(appDiagnosticsSource.includes('./modules/domain/applications'), true);
  assert.equal(appDiagnosticsSource.includes('./modules/foundation/auth/session-adapter'), true);
  assert.equal(appDiagnosticsSource.includes('./modules/foundation/files/material-access'), true);
  assert.equal(
    appDiagnosticsSource.includes('lookupConfigured: true'),
    true,
    'Root diagnostics should report the material lookup seam as configured while the dev safe URL provider remains explicit',
  );
  assert.equal(
    appDiagnosticsSource.includes("provider: 'dev'"),
    true,
    'Root diagnostics should wire the dev material access provider explicitly until real OSS provider is ready',
  );
  assert.equal(appModuleSource.includes('DiagnosticsModule'), true);
  assert.equal(appModuleSource.includes('ROOT_DIAGNOSTIC_PROVIDERS'), true);
  assert.equal(appModuleSource.includes('ROOT_DIAGNOSTIC_REGISTRY'), true);
  assert.equal(appModuleSource.includes('controllers: [HealthController]'), true);
  assert.equal(appModuleSource.includes('HealthModule'), false);
}

async function runHealthCompatibilityContract() {
  const controller = new HealthController({
    collect: async () => [
      {
        key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
        status: 'degraded',
        details: {
          mode: 'auto',
          databaseUrlConfigured: false,
          readProvider: 'memory',
          writeProvider: 'memory',
        },
      },
    ],
  });

  const health = await controller.getHealth();
  assert.deepEqual(health, {
    ok: true,
    service: 'nuanyi-api',
    sampleStatus: 'submitted',
    diagnostics: [
      {
        key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
        status: 'degraded',
        details: {
          mode: 'auto',
          databaseUrlConfigured: false,
          readProvider: 'memory',
          writeProvider: 'memory',
        },
      },
    ],
  });
  assertDiagnosticItemShape(health.diagnostics[0] as DiagnosticItem, {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'auto',
      databaseUrlConfigured: false,
      readProvider: 'memory',
      writeProvider: 'memory',
    },
  });

  const failedController = new HealthController({
    collect: async () => {
      throw new Error('diagnostics unavailable');
    },
  });
  const failedHealth = await failedController.getHealth();
  assert.equal(failedHealth.ok, true);
  assert.equal(failedHealth.service, 'nuanyi-api');
  assert.equal(failedHealth.sampleStatus, 'submitted');
  assert.deepEqual(failedHealth, {
    ok: true,
    service: 'nuanyi-api',
    sampleStatus: 'submitted',
    diagnostics: [
      {
        key: 'foundation.diagnostics',
        status: 'degraded',
        details: {
          reason: 'diagnostics collect failed',
        },
      },
    ],
  });
  assertDiagnosticItemShape(failedHealth.diagnostics[0] as DiagnosticItem, {
    key: 'foundation.diagnostics',
    status: 'degraded',
    details: {
      reason: 'diagnostics collect failed',
    },
  });
}

async function runMaterialAccessHealthSmokeContract() {
  const registry = createDiagnosticRegistry(createRootDiagnosticProviders({
    resumeLeadPersistence: {
      mode: 'auto',
      databaseUrlConfigured: true,
      readProvider: 'prisma',
      writeProvider: 'prisma',
    },
    jobPostingPersistence: {
      mode: 'auto',
      databaseUrlConfigured: false,
      runtimeProvider: 'memory',
      devFilePersistenceEnabled: false,
      prismaSeamProvider: 'none',
      productionReady: false,
      reason: 'DATABASE_URL is not configured',
    },
    sessionSource: createSessionSourceDiagnostic({ mode: 'auto' }),
    materialAccess: createMaterialAccessDiagnostic({ provider: 'dev' }),
  }));
  const controller = new HealthController(registry);

  const health = await controller.getHealth();
  assert.equal(health.ok, true);
  assert.equal(health.service, 'nuanyi-api');
  assert.equal(health.sampleStatus, 'submitted');

  const materialAccess = findDiagnosticItem(health.diagnostics, MATERIAL_ACCESS_DIAGNOSTIC_KEY);
  const jobPostingPersistence = findDiagnosticItem(health.diagnostics, JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY);
  assertDiagnosticItemShape(jobPostingPersistence, {
    key: JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'auto',
      databaseUrlConfigured: false,
      runtimeProvider: 'memory',
      devFilePersistenceEnabled: false,
      prismaSeamProvider: 'none',
      productionReady: false,
      reason: 'DATABASE_URL is not configured',
    },
  });
  assertDiagnosticItemShape(materialAccess, {
    key: MATERIAL_ACCESS_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      provider: 'dev',
      lookupConfigured: false,
      lookupProvider: 'unconfigured',
      safeUrlProviderConfigured: true,
      safeUrlProvider: 'dev',
      realSafeUrlProviderConfigured: false,
      uploadTokenProvider: 'dev',
      materialSessionProvider: 'dev',
      productionReady: false,
      controlledRouteConfigured: true,
      authorizationBoundary: 'session-seam-only',
      returnsPrivateStorageFields: false,
      reason: 'dev material access serves prevalidated public display URLs through a controlled route; real OSS safe URL, upload token, and material session providers are not configured',
    },
  });

  assertNoForbiddenDiagnosticText(health, [
    'objectKey',
    'bucket',
    'signedUrl',
    'secret',
    'internalPath',
    'storageRef',
    'materialId',
  ]);
}

async function main() {
  await runRegistryContract();
  await runResumeLeadPersistenceDiagnosticContract();
  await runJobPostingPersistenceDiagnosticContract();
  await runSessionSourceDiagnosticContract();
  runProductionPolicySourceContract();
  await runAuditLogWriterContract();
  runDataScopeRuntimeEvidenceContract();
  runAuthErrorShapeLeakGuard();
  await runRbacRoutePermissionMetadataDiagnosticContract();
  await runMaterialAccessDiagnosticContract();
  runFoundationDependencyContract();
  await runHealthCompatibilityContract();
  await runMaterialAccessHealthSmokeContract();
  console.log('foundation diagnostics contract passed');
}

void main();
