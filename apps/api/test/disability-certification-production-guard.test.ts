import assert from 'node:assert/strict';
import {
  AuditStatus,
  EnterprisePermissionCode,
  PlatformPermissionCode,
} from '@nuanyi/shared-kernel';
import { HealthController } from '../src/modules/foundation/health/health.controller';
import { isSafePublicMaterialUrl } from '../src/modules/foundation/files/material-access';
import { RBAC_P0_ROUTE_PERMISSIONS } from '../src/modules/foundation/auth/route-permission-registry';
import {
  readWorkspaceFile,
} from './support/resume-lead-test-support';
import { listTypeScriptFiles, readWorkspaceDirectory } from './support/source-test-support';

const DISABILITY_CERTIFICATION_SECURITY_GUARD_INDEX = [
  'public material DTO excludes fileUrl and private storage fields',
  'domain and Prisma may retain internal fileUrl/storage references',
  'app responses and error bodies use metadata allowlist only',
  'material access route resolves disability certification material ownership through repository lookup',
  'dev safe URL provider is temporary and real OSS safe URL provider plus full RBAC data scope remain follow-up work',
] as const;

function runSourceBoundaryGuard() {
  const prismaRepositorySource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts',
  );
  const prismaMapperSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.prisma-mapper.ts',
  );
  const prismaWriteDataSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.prisma-write-data.ts',
  );
  const prismaProviderSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.prisma-provider.ts',
  );
  const devSeedSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.dev-seed.ts',
  );
  const sharedKernelContractsSource = readWorkspaceFile('packages/shared-kernel/src/contracts/index.ts');
  const domainModuleSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.module.ts',
  );
  const domainServiceSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.domain-service.ts',
  );
  const repositorySource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.repository.ts',
  );
  const materialAccessSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/files/material-access.ts',
  );
  const materialAccessControllerSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/files/material-access.controller.ts',
  );
  const materialAccessServiceSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/files/material-access.service.ts',
  );
  const materialAccessPolicySource = readWorkspaceFile(
    'apps/api/src/modules/foundation/files/material-access.policy.ts',
  );
  const materialSafeUrlProviderSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/files/material-safe-url.provider.ts',
  );
  const materialAccessModuleSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/files/material-access.module.ts',
  );
  const materialAccessLookupSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.material-access-lookup.ts',
  );
  const appModuleSource = readWorkspaceFile('apps/api/src/app.module.ts');
  const appDiagnosticsSource = [
    readWorkspaceFile('apps/api/src/app.diagnostics.ts'),
    readWorkspaceFile('apps/api/src/app.diagnostics.rbac-metadata.ts'),
    readWorkspaceFile('apps/api/src/app.diagnostics.rbac-calculation.ts'),
  ].join('\n');
  const authModuleSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/auth.module.ts');
  const authorizationPolicySource = readWorkspaceFile(
    'apps/api/src/modules/foundation/auth/authorization-policy.ts',
  );
  const routeRegistrySource = readWorkspaceFile(
    'apps/api/src/modules/foundation/auth/route-permission-registry.ts',
  );
  const sessionAdapterSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/session-adapter.ts');
  const productionPolicySource = readWorkspaceFile(
    'apps/api/src/modules/foundation/auth/production-policy-source.ts',
  );
  const dataScopeRuntimeEvidenceSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/auth/data-scope-runtime-evidence.ts',
  );
  const auditLogWriterSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/audit-log/audit-log-writer.ts',
  );
  const adminLeadApplicationServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/application-leads/application-lead.application-service.ts',
  );
  const adminLeadControllerSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/application-leads/application-lead.controller.ts',
  );
  const enterpriseApplicationControllerSource = readWorkspaceFile(
    'apps/api/src/modules/apps/enterprise/applications/application.controller.ts',
  );
  const miniappServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/miniapp/disability-certification/disability-certification.application-service.ts',
  );
  const adminControllerSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/disability-certifications/disability-certification.controller.ts',
  );
  const miniappControllerSource = readWorkspaceFile(
    'apps/api/src/modules/apps/miniapp/disability-certification/disability-certification.controller.ts',
  );
  const adminApplicationServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/disability-certifications/disability-certification.application-service.ts',
  );
  const disabilityErrorMapperSource = readWorkspaceFile(
    'apps/api/src/modules/apps/disability-certification-error.mapper.ts',
  );
  const disabilityErrorResponseSource = readWorkspaceFile(
    'apps/api/src/modules/apps/disability-certification-error-response.ts',
  );
  const adminDisabilityDtoSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/disability-certifications/disability-certification.dto.ts',
  );
  const miniappDisabilityDtoSource = readWorkspaceFile(
    'apps/api/src/modules/apps/miniapp/disability-certification/disability-certification.dto.ts',
  );
  const miniappApplicationServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/miniapp/disability-certification/disability-certification.application-service.ts',
  );
  const schemaSource = readWorkspaceFile('prisma/schema.prisma');
  const migrationSource = readWorkspaceFile(
    'prisma/migrations/20260703010000_disability_certification_schema/migration.sql',
  );

  assert.equal(
    devSeedSource.includes("NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION === '1'"),
    true,
    'Dev seed must be guarded by an explicit opt-in env flag',
  );
  assert.deepEqual(DISABILITY_CERTIFICATION_SECURITY_GUARD_INDEX, [
    'public material DTO excludes fileUrl and private storage fields',
    'domain and Prisma may retain internal fileUrl/storage references',
    'app responses and error bodies use metadata allowlist only',
    'material access route resolves disability certification material ownership through repository lookup',
    'dev safe URL provider is temporary and real OSS safe URL provider plus full RBAC data scope remain follow-up work',
  ]);
  assert.equal(
    prismaRepositorySource.split('\n').length < 360,
    true,
    'Prisma repository facade should stay focused on database read/write orchestration',
  );
  for (const [name, source] of [
    ['Prisma mapper', prismaMapperSource],
    ['Prisma write data builder', prismaWriteDataSource],
    ['Prisma provider', prismaProviderSource],
    ['dev seed', devSeedSource],
  ] as const) {
    assert.equal(source.trim().length > 0, true, `${name} split file should exist`);
  }
  assert.equal(
    prismaMapperSource.includes('mapPrismaDisabilityCertificationRowToTask'),
    true,
    'Prisma row-to-domain mapper should live outside the repository orchestration file',
  );
  assert.equal(
    prismaWriteDataSource.includes('toApplicationCreateData'),
    true,
    'Prisma write data builders should live outside the repository orchestration file',
  );
  assert.equal(
    prismaProviderSource.includes('resolveDisabilityCertificationPersistenceMode'),
    true,
    'Prisma provider selection and persistence mode should live outside the repository orchestration file',
  );
  assert.equal(
    domainModuleSource.includes("decision.provider === 'prisma' && shouldSeedDisabilityCertificationPrismaDevRecords()"),
    true,
    'Dev seed must only run when the runtime provider is Prisma',
  );
  assert.equal(
    prismaRepositorySource.includes('storageRef:') || prismaRepositorySource.includes('storageProvider:'),
    false,
    'Prisma material mapper must not return private storage fields',
  );
  assert.equal(
    domainServiceSource.includes('isSafePublicMaterialUrl'),
    true,
    'Disability certification submission validation should use foundation material access seam',
  );
  assert.equal(
    materialAccessSource.includes('createMaterialAccessDiagnostic'),
    true,
    'Foundation files should expose health-safe material access diagnostics',
  );
  assert.equal(
    materialAccessSource.includes('isSafePublicMaterialUrl'),
    true,
    'Foundation files should own public material URL safety validation',
  );
  assert.equal(
    materialAccessSource.includes('MaterialAccessRouteRequest'),
    true,
    'Foundation files should expose a controlled material access route contract',
  );
  assert.equal(
    materialAccessSource.includes("provider: 'dev'"),
    true,
    'Controlled material access route must default to the dev safe URL provider seam',
  );
  assert.equal(
    materialAccessSource.includes('lookupConfigured') && materialAccessSource.includes('lookupProvider'),
    true,
    'Material access diagnostics should expose lookup configured/unconfigured state without material ids',
  );
  assert.equal(
    materialAccessModuleSource.includes('MaterialAccessController'),
    true,
    'Material access module should register the controlled route controller',
  );
  assert.equal(
    appModuleSource.includes('MaterialAccessModule.registerLookup') &&
      appModuleSource.includes('DisabilityCertificationMaterialAccessLookup'),
    true,
    'Root API module should wire material access lookup to disability certification repository adapter',
  );
  assert.equal(
    authModuleSource.includes('AuthorizationPolicyService'),
    true,
    'AuthModule should register the RBAC-P0 authorization policy seam',
  );
  assert.equal(
    authModuleSource.includes('PRODUCTION_POLICY_SOURCE') &&
      authModuleSource.includes('PRODUCTION_POLICY_SOURCE_DIAGNOSTIC') &&
      productionPolicySource.includes('ProductionPolicySourcePort') &&
      productionPolicySource.includes('UnconfiguredProductionPolicySource') &&
      productionPolicySource.includes('LocalTestProductionPolicySource') &&
      productionPolicySource.includes('ManagedLocalProductionPolicySource') &&
      productionPolicySource.includes('managed_local_config') &&
      productionPolicySource.includes('productionReady: false') &&
      productionPolicySource.includes('AUTH_POLICY_SOURCE_UNCONFIGURED'),
    true,
    'Production policy/config source must be represented as a foundation port with safe unconfigured, local-test, and managed-local diagnostics',
  );
  assert.equal(
    authorizationPolicySource.includes('getRequiredRoutePermissions') &&
      authorizationPolicySource.includes('AUTH_PERMISSION_DENIED'),
    true,
    'Authorization policy must use the route registry and shared auth error shape',
  );
  assert.equal(
    sessionAdapterSource.includes('EnvRealSessionSource') &&
      sessionAdapterSource.includes('authorization') &&
      sessionAdapterSource.includes('cookie') &&
      sessionAdapterSource.includes('Bearer') &&
      sessionAdapterSource.includes('fallbackEnabled: false'),
    true,
    'Real session source should use bearer/cookie credentials and must not fall back to dev session headers',
  );
  assert.equal(
    adminControllerSource.includes('@Req() request: { requestContext: RequestContext }') &&
      adminControllerSource.includes('request.requestContext') &&
      materialAccessControllerSource.includes("@Headers('authorization')") &&
      materialAccessControllerSource.includes("@Headers('cookie')"),
    true,
    'Admin disability read routes should consume guard-injected requestContext while material access route still passes bearer/cookie into its own seam',
  );
  assert.equal(
    adminApplicationServiceSource.includes('AuthorizationPolicyService') &&
      adminApplicationServiceSource.includes("'admin.disabilityCertification.review'"),
    true,
    'Admin disability certification review should use the RBAC route permission registry seam',
  );
  for (const routeKey of [
    'admin.disabilityCertification.tasks.list',
    'admin.disabilityCertification.tasks.detail',
    'admin.disabilityCertification.logs',
    'admin.disabilityCertification.statusHistory',
  ]) {
    assert.equal(
      adminApplicationServiceSource.includes(`'${routeKey}'`),
      true,
      `Admin disability certification read candidate ${routeKey} should have concrete route permission wiring`,
    );
  }
  assert.equal(
    domainServiceSource.includes('getByIdForReviewer') &&
      repositorySource.includes('reviewerAccountId') &&
      prismaRepositorySource.includes('reviewerId'),
    true,
    'Admin disability certification read query should have reviewer scope and scoped repository query evidence',
  );
  assert.equal(
    adminApplicationServiceSource.includes('assertPermission(session, PlatformPermissionCode.AuditReview)'),
    false,
    'Admin disability certification review must not bypass the route permission registry with direct permission checks',
  );
  assert.equal(
    sessionAdapterSource.includes('PLATFORM_HEADER_ROLE_PERMISSION_PRESETS') &&
      sessionAdapterSource.includes('resolvePlatformHeaderRole'),
    true,
    'Header session adapter should expose explicit platform role permission mapping for dev/test RBAC-P0',
  );
  assert.equal(
    adminLeadApplicationServiceSource.includes('AuthorizationPolicyService'),
    true,
    'Admin lead write actions should use the RBAC route permission registry seam',
  );
  for (const routeKey of [
    'admin.applicationLeads.assign',
    'admin.applicationLeads.follow',
    'admin.applicationLeads.complete',
  ]) {
    assert.equal(
      adminLeadApplicationServiceSource.includes(`'${routeKey}'`),
      true,
      `Admin lead write action should use ${routeKey}`,
    );
  }
  assert.equal(
    adminLeadApplicationServiceSource.includes('assertPermission('),
    false,
    'Admin lead write actions must not bypass the route permission registry with direct permission checks',
  );
  for (const action of ['assign', 'follow', 'complete', 'overrideStatus']) {
    assert.equal(
      adminLeadControllerSource.includes(`this.applicationService.${action}(request.requestContext,`),
      true,
      `Admin lead ${action} should pass the guard-injected request context`,
    );
  }
  for (const expected of [
    'admin.companyOnboarding.auditTasks.list',
    'admin.jobPostingAudit.review',
    'admin.disabilityCertification.statusHistory',
    'admin.applicationLeads.assign',
    'admin.applicationLeads.follow',
    'admin.applicationLeads.complete',
    'admin.settings.accounts.write',
    'enterprise.jobs.saveDraft',
    'enterprise.applications.downloadAttachment',
    'enterprise.applications.inviteInterview',
    'enterprise.interviews.reinvite',
    'enterprise.accountSettings.manage',
  ]) {
    assert.equal(
      routeRegistrySource.includes(expected),
      true,
      `RBAC-P0 route registry should include ${expected}`,
    );
  }
  assert.equal(
    enterpriseApplicationControllerSource.includes("@RequireRoutePermission('enterprise.applications.downloadAttachment')"),
    true,
    'Enterprise application attachment downloads must declare a route permission',
  );
  assert.equal(
    routeRegistrySource.includes('RBAC_P0_ROUTE_PERMISSION_METADATA') &&
      routeRegistrySource.includes('dataScope') &&
      routeRegistrySource.includes('runtimeEnforced') &&
      routeRegistrySource.includes('runtimeEnforcementStage'),
    true,
    'RBAC-P0 route registry should expose permission/data-scope metadata for staged enforcement',
  );
  for (const expectedScope of [
    'platform_audit_scope',
    'platform_lead_scope',
    'enterprise_company',
    'miniapp_self',
    'public',
  ]) {
    assert.equal(
      routeRegistrySource.includes(expectedScope),
      true,
      `RBAC-P0 route metadata should include ${expectedScope}`,
    );
  }
  assert.equal(
    routeRegistrySource.includes('ADMIN_RUNTIME_ENFORCED_ROUTE_KEYS'),
    true,
    'RBAC-P0 registry should make currently runtime-enforced routes explicit',
  );
  assert.equal(
    routeRegistrySource.includes('ADMIN_RUNTIME_ENFORCED_ROUTE_KEYS') &&
      routeRegistrySource.includes('admin.disabilityCertification.tasks.list') &&
      routeRegistrySource.includes('admin.disabilityCertification.tasks.detail') &&
      routeRegistrySource.includes('admin.disabilityCertification.logs') &&
      routeRegistrySource.includes('admin.disabilityCertification.statusHistory'),
    true,
    'Admin disability certification read family should be explicit runtime-enforced route metadata after wiring evidence lands',
  );
  assert.equal(
    routeRegistrySource.includes("'admin.disabilityCertification.review'") &&
      adminApplicationServiceSource.includes("'admin.disabilityCertification.review'") &&
      adminLeadApplicationServiceSource.includes("'admin.applicationLeads.assign'") &&
      adminLeadApplicationServiceSource.includes("'admin.applicationLeads.follow'") &&
      adminLeadApplicationServiceSource.includes("'admin.applicationLeads.complete'"),
    true,
    'Every runtimeEnforced=true route should have concrete AuthorizationPolicyService wiring evidence',
  );
  assert.equal(
    appDiagnosticsSource.includes('createRbacRoutePermissionMetadataDiagnostic') &&
      appDiagnosticsSource.includes('RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY') &&
      appDiagnosticsSource.includes('surfaceCounts') &&
      appDiagnosticsSource.includes('dataScopeCounts') &&
      appDiagnosticsSource.includes('runtimeEnforcedCounts') &&
      appDiagnosticsSource.includes('runtimeEnforcedGapMatrix') &&
      appDiagnosticsSource.includes('gapCategoryCounts') &&
      appDiagnosticsSource.includes('runtimeEnforcementStageCounts') &&
      appDiagnosticsSource.includes('adminReadEnforcementReadiness') &&
      appDiagnosticsSource.includes('adminReadPromotionPreflight') &&
      appDiagnosticsSource.includes('realPermissionSourcePreflight') &&
      appDiagnosticsSource.includes('dataScopeEnforcementPreflight') &&
      appDiagnosticsSource.includes('auditLogPreflight') &&
      appDiagnosticsSource.includes('promotionChecklist') &&
      productionPolicySource.includes('externalBackendEvidence') &&
      productionPolicySource.includes('PRODUCTION_POLICY_MANAGED_CONFIG_ENV') &&
      productionPolicySource.includes('PRODUCTION_POLICY_MANAGED_CONFIG_FILE_ENV') &&
      productionPolicySource.includes('createProductionPolicySourceFromConfig') &&
      productionPolicySource.includes('parseProductionPolicyManagedConfig') &&
      productionPolicySource.includes('evaluateManagedPolicyConfigAdapterDelta') &&
      productionPolicySource.includes('evaluateManagedPolicySourceNarrowing') &&
      productionPolicySource.includes('PRODUCTION_POLICY_BACKEND_EVIDENCE_ENV') &&
      productionPolicySource.includes('createProductionPolicySourceFromBackendEvidence') &&
      productionPolicySource.includes('evaluateProductionPolicyBackendAdapter') &&
      productionPolicySource.includes('AUTH_POLICY_SOURCE_CONFIG_INVALID') &&
      productionPolicySource.includes('evaluateProductionPolicyPromotionGuard') &&
      appDiagnosticsSource.includes('productionBackendReady') &&
      appDiagnosticsSource.includes('realPermissionBackend') &&
      appDiagnosticsSource.includes('routeLevelRuntimeEnforcement') &&
      appDiagnosticsSource.includes('hardening') &&
      appDiagnosticsSource.includes('candidateSelfScope') &&
      appDiagnosticsSource.includes('writeActionScopeConsistency') &&
      appDiagnosticsSource.includes('productionWriter') &&
      appDiagnosticsSource.includes('productionWriterSeam') &&
      appDiagnosticsSource.includes('structuredErrorShape') &&
      appDiagnosticsSource.includes('DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC') &&
      appDiagnosticsSource.includes('AUDIT_LOG_WRITER_DIAGNOSTIC') &&
      appDiagnosticsSource.includes('realPermissionSource') &&
      appDiagnosticsSource.includes('policySourceEvidenceCount') &&
      appDiagnosticsSource.includes('realPermissionSourceBlockerCount') &&
      appDiagnosticsSource.includes('completeDataScopeEnforcement') &&
      appDiagnosticsSource.includes('foundationAuditLog') &&
      dataScopeRuntimeEvidenceSource.includes('DataScopeRuntimeEvidencePort') &&
      dataScopeRuntimeEvidenceSource.includes('LocalDataScopeRuntimeEvidence') &&
      dataScopeRuntimeEvidenceSource.includes('evaluateDataScopeRoutePromotionGuard') &&
      dataScopeRuntimeEvidenceSource.includes('evaluateDataScopeEnforcementDeltaGuard') &&
      dataScopeRuntimeEvidenceSource.includes('evaluateRouteFamilyDataScopeNarrowing') &&
      dataScopeRuntimeEvidenceSource.includes('evaluateDataScopeEnforcementHardening') &&
      dataScopeRuntimeEvidenceSource.includes('nextCandidateCounts') &&
      dataScopeRuntimeEvidenceSource.includes('candidateEvidenceCounts') &&
      dataScopeRuntimeEvidenceSource.includes('enterpriseCompanyScope') &&
      dataScopeRuntimeEvidenceSource.includes('completeDataScopeEnforcement') &&
      auditLogWriterSource.includes('AuditLogWriterPort') &&
      auditLogWriterSource.includes('UnconfiguredAuditLogWriter') &&
      auditLogWriterSource.includes('InProcessAuditLogWriter') &&
      auditLogWriterSource.includes('ProductionAuditLogWriterAdapter') &&
      auditLogWriterSource.includes('evaluateAuditLogActionCoverageGuard') &&
      auditLogWriterSource.includes('createAuditLogWriteEventEnvelope') &&
      auditLogWriterSource.includes('evaluateAuditLogProductionWriterSeam') &&
      auditLogWriterSource.includes('evaluateAuditLogWriterDeltaGuard') &&
      auditLogWriterSource.includes('evaluateAuditLogWriterNarrowing') &&
      auditLogWriterSource.includes('correlationIdPresent') &&
      auditLogWriterSource.includes('actorKind') &&
      auditLogWriterSource.includes('resourceKind') &&
      auditLogWriterSource.includes('outcome') &&
      auditLogWriterSource.includes('auditReviewActions') &&
      auditLogWriterSource.includes('materialViewActions') &&
      auditLogWriterSource.includes('leadWriteActions') &&
      auditLogWriterSource.includes('enterpriseApplicationInterviewActions') &&
      appDiagnosticsSource.includes('requiredEvidenceCounts') &&
      appDiagnosticsSource.includes('contractEvidence') &&
      appDiagnosticsSource.includes('managedConfigEvidence') &&
      appDiagnosticsSource.includes('blockerCounts'),
    true,
    'RBAC diagnostics should expose only route metadata counts/surfaces/scopes/runtime enforcement gap/stage/preflight counts and consume policy source port evidence safely',
  );
  for (const forbidden of [
    'PlatformPermissionCode',
    'EnterprisePermissionCode',
    'PLATFORM_HEADER_ROLE_PERMISSION_PRESETS',
    'platform_admin',
    'service_staff',
    'service_supervisor',
    'admin.applicationLeads.assign',
    'admin.disabilityCertification.tasks.list',
    'admin.disabilityCertification.tasks.detail',
    'admin.disabilityCertification.logs',
    'admin.disabilityCertification.statusHistory',
    'materials/:materialId/admin',
    'enterprise.jobs.submit',
    'miniapp.disabilityCertification.submit',
    'routeKey',
    'permissionCode',
    'roleMapping',
    'x-admin-session-account-id',
    'auditTaskId',
    'candidateUserId',
    'lead-demo',
    'reviewerAccountIds',
    'storageRef',
  ]) {
    assert.equal(
      appDiagnosticsSource.includes(forbidden),
      false,
      `RBAC diagnostics source must not expose ${forbidden}`,
    );
  }
  assert.equal(
    materialAccessModuleSource.includes("from '../../domain/"),
    false,
    'Foundation material access module must not import domain modules directly',
  );
  assert.equal(
    materialAccessLookupSource.includes('DisabilityCertificationRepositoryPort') &&
      materialAccessLookupSource.includes('findMaterialAccessById'),
    true,
    'Disability material lookup should adapt the domain repository port for ownership checks',
  );
  assert.equal(
    materialAccessControllerSource.includes("@Controller('materials')"),
    true,
    'Controlled material access route should live under /api/v1/materials',
  );
  assert.equal(
    materialAccessControllerSource.includes('AdminSessionService'),
    true,
    'Admin material access boundary must use the foundation admin session seam',
  );
  assert.equal(
    materialAccessControllerSource.includes('MiniappSessionService'),
    true,
    'Miniapp material access boundary must use the foundation miniapp session seam',
  );
  assert.equal(
    materialAccessControllerSource.includes('MaterialAccessService'),
    true,
    'Material access controller should delegate to the foundation service seam',
  );
  assert.equal(
    materialAccessServiceSource.includes('createAuthHttpException') && materialAccessServiceSource.includes('403'),
    true,
    'Material access service must return a structured 403 while authorization/provider is unconfigured',
  );
  assert.equal(
    materialAccessServiceSource.includes('@Inject(MaterialAccessPolicyService)'),
    true,
    'Material access service must use the MaterialAccessModule-configured policy service at runtime',
  );
  assert.equal(
    materialAccessServiceSource.includes('MATERIAL_ACCESS_PROVIDER_UNCONFIGURED'),
    true,
    'Unconfigured material access must be observable through a stable error code',
  );
  assert.equal(
    materialAccessPolicySource.includes('MaterialAccessLookupPort'),
    true,
    'Material access ownership lookup should be represented as a foundation port',
  );
  assert.equal(
    materialAccessPolicySource.includes('MaterialReviewerScopePort') &&
      materialAccessPolicySource.includes('UnconfiguredMaterialReviewerScope') &&
      materialAccessPolicySource.includes('canReviewMaterial'),
    true,
    'Material reviewer data scope should have a foundation port without forcing a fake production scope source',
  );
  assert.equal(
    materialAccessPolicySource.includes('MaterialAccessPolicyService'),
    true,
    'Material access ownership decisions should live in a foundation policy service',
  );
  assert.equal(
    materialAccessPolicySource.includes('UnconfiguredMaterialAccessLookup'),
    true,
    'Default material lookup should distinguish unconfigured from explicitly missing records',
  );
  assert.equal(
    materialAccessPolicySource.includes('return undefined;'),
    true,
    'Default material lookup must not treat every material id as explicitly missing',
  );
  assert.equal(
    materialAccessPolicySource.includes('MATERIAL_ACCESS_NOT_FOUND'),
    true,
    'Material access lookup seam should support structured 404 for missing material ids',
  );
  assert.equal(
    materialAccessPolicySource.includes('MATERIAL_ACCESS_FORBIDDEN'),
    true,
    'Material access policy should support structured 403 for wrong audience',
  );
  assert.equal(
    materialAccessControllerSource.includes('MATERIAL_ACCESS_FORBIDDEN'),
    false,
    'Material access controller must not inline ownership decisions',
  );
  assert.equal(
    materialAccessServiceSource.includes('MaterialAccessPolicyService'),
    true,
    'Material access service should delegate ownership decisions to policy service',
  );
  assert.equal(
    materialAccessServiceSource.includes('candidateUserId'),
    false,
    'Material access service must not inline candidate ownership checks',
  );
  assert.equal(
    materialAccessServiceSource.includes('auditTaskId'),
    false,
    'Material access service must not inline audit task ownership checks',
  );
  assert.equal(
    materialAccessModuleSource.includes('MATERIAL_ACCESS_LOOKUP'),
    true,
    'Material access module should register the material lookup seam',
  );
  assert.equal(
    materialAccessModuleSource.includes('registerLookup'),
    true,
    'Material access module should allow root wiring to replace unconfigured lookup with a domain adapter',
  );
  assert.equal(
    materialAccessModuleSource.includes('MaterialAccessPolicyService'),
    true,
    'Material access module should register the ownership policy service',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('SAFE_MATERIAL_URL_PROVIDER'),
    true,
    'Foundation files should expose a safe material URL provider token for future OSS wiring',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('SafeMaterialUrlProviderPort'),
    true,
    'Foundation files should define a safe material URL provider port',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('RealSafeMaterialUrlProviderPort'),
    true,
    'Foundation files should reserve a real OSS safe URL provider port without wiring secrets',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('MaterialUploadTokenProviderPort'),
    true,
    'Foundation files should reserve an upload token provider port without exposing storage internals',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('MaterialSessionProviderPort'),
    true,
    'Foundation files should reserve a material session provider port for future real session wiring',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('createSafeMaterialUrlProvider'),
    true,
    'Foundation files should provide a factory for the safe material URL provider',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('UnconfiguredSafeMaterialUrlProvider'),
    true,
    'Safe material URL provider must default to an unconfigured implementation',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('MATERIAL_SAFE_URL_PROVIDER_UNCONFIGURED'),
    true,
    'Unconfigured safe URL provider must expose a stable structured error code',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('process.env'),
    false,
    'Safe material URL provider seam must not read private local env before real OSS wiring',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('signedUrl'),
    false,
    'Safe material URL provider seam must not expose signedUrl as a public contract field',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('createSafeUrl(input: SafeMaterialUrlInput): string'),
    true,
    'Safe material URL provider seam must expose a stable createSafeUrl contract',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('getDiagnostic()'),
    true,
    'Safe material URL provider seam should expose provider diagnostics without leaking storage internals',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('realSafeUrlProviderConfigured: false'),
    true,
    'Material provider diagnostics must not mislabel the dev seam as a real safe URL provider',
  );
  assert.equal(
    materialSafeUrlProviderSource.includes('productionReady: false'),
    true,
    'Material provider diagnostics must keep dev/upload/session seams explicitly non-production-ready',
  );
  assert.equal(
    /interface DisabilityCertificationMaterialDto\s*{[^}]*fileUrl/.test(sharedKernelContractsSource),
    false,
    'Public disability certification material response DTO must not expose fileUrl',
  );
  assert.equal(
    /interface SubmitMiniappDisabilityCertificationMaterialDto\s*{[^}]*fileUrl/.test(sharedKernelContractsSource),
    true,
    'Submit material input may still carry a temporary uploaded file URL before real upload token wiring',
  );
  assert.equal(
    /interface MiniappDisabilityCertificationCurrentDto\s*{[^}]*canResubmit/.test(sharedKernelContractsSource),
    true,
    'Miniapp current contract should expose canResubmit for rejected resubmission flow',
  );
  assert.equal(
    /interface MiniappDisabilityCertificationCurrentDto\s*{[^}]*resubmitMessage/.test(sharedKernelContractsSource),
    true,
    'Miniapp current contract should expose a resubmit message boundary for rejected flow copy',
  );
  assert.equal(
    /type MiniappDisabilityCertificationUploadPreparationDto\s*=\s*DevMaterialUploadPreparationDto/.test(sharedKernelContractsSource),
    true,
    'Disability certification upload preparation should reuse the shared material preparation contract',
  );
  assert.equal(
    /interface DevMaterialUploadPreparationDto\s*{[^}]*uploadToken/.test(sharedKernelContractsSource),
    true,
    'Shared material upload preparation contract should expose uploadToken',
  );
  assert.equal(
    /interface DevMaterialUploadPreparation\s+extends\s+DevMaterialUploadResult\s*{[^}]*uploadToken/.test(materialAccessSource),
    true,
    'Foundation material upload preparation seam should expose uploadToken',
  );
  assert.equal(
    materialAccessModuleSource.includes('SAFE_MATERIAL_URL_PROVIDER'),
    true,
    'Material access module should register the safe material URL provider token',
  );
  for (const source of [sharedKernelContractsSource, prismaRepositorySource]) {
    for (const forbidden of ['objectKey', 'bucket', 'signedUrl', 'internalPath']) {
      assert.equal(
        source.includes(forbidden),
        false,
        `Material public DTO and mapper sources must not expose ${forbidden}`,
      );
    }
  }
  assert.equal(
    miniappServiceSource.includes("status: 'not_submitted'"),
    true,
    'not_submitted should only be assembled in miniapp current view',
  );
  assert.equal(
    miniappServiceSource.includes('canResubmit: task.status === AuditStatus.Rejected'),
    true,
    'Miniapp current view should derive canResubmit from the rejected status boundary',
  );
  assert.equal(
    miniappControllerSource.includes("upload-preparations"),
    true,
    'Miniapp disability controller should expose an upload preparation seam endpoint',
  );
  assert.equal(
    sharedKernelContractsSource.includes("uploadMethod: 'POST'"),
    true,
    'Upload preparation contract should tell frontend which method can hit uploadUrl',
  );
  assert.equal(
    materialAccessControllerSource.includes("@Post('uploads/dev/:userId/:fileName')"),
    true,
    'Material access controller should expose the dev upload endpoint returned by upload preparation',
  );
  assert.equal(
    materialAccessControllerSource.includes('uploadDevMaterial'),
    true,
    'Material access controller should route the dev upload seam through a named handler',
  );
  assert.equal(schemaSource.includes('not_submitted'), false);
  assert.equal(migrationSource.includes('not_submitted'), false);
  assert.equal(prismaRepositorySource.includes('DisabilityCertificationRepository') && domainModuleSource.includes('DISABILITY_CERTIFICATION_REPOSITORY'), true);

  for (const [name, source] of [
    ['admin controller', adminControllerSource],
    ['miniapp controller', miniappControllerSource],
    ['material access controller', materialAccessControllerSource],
  ] as const) {
    assert.equal(source.includes('Prisma'), false, `${name} must not import Prisma directly`);
    assert.equal(source.includes('DisabilityCertificationDomainService'), false, `${name} must go through application service`);
    assert.equal(source.includes('DisabilityCertificationRepository'), false, `${name} must not depend on repository`);
  }

  for (const [name, source] of [
    ['material access controller', materialAccessControllerSource],
    ['material access service', materialAccessServiceSource],
    ['material access policy', materialAccessPolicySource],
  ] as const) {
    for (const forbidden of ['objectKey', 'bucket', 'signedUrl', 'internalPath', 'storageRef']) {
      assert.equal(
        source.includes(forbidden),
        false,
        `${name} must not expose private material field ${forbidden}`,
      );
    }
  }

  for (const [name, source] of [
    ['admin application service', adminApplicationServiceSource],
    ['miniapp application service', miniappApplicationServiceSource],
  ] as const) {
    assert.equal(source.includes('Prisma'), false, `${name} must not import Prisma directly`);
    assert.equal(source.includes('DisabilityCertificationRepository'), false, `${name} must not depend on repository`);
    assert.equal(source.includes('DisabilityCertificationDomainService'), true, `${name} should compose through domain service`);
  }

  for (const [name, source] of [
    ['admin disability controller', adminControllerSource],
    ['miniapp disability controller', miniappControllerSource],
    ['admin disability application service', adminApplicationServiceSource],
    ['miniapp disability application service', miniappApplicationServiceSource],
    ['admin disability DTO alias', adminDisabilityDtoSource],
    ['miniapp disability DTO alias', miniappDisabilityDtoSource],
    ['disability error mapper', disabilityErrorMapperSource],
    ['disability error response', disabilityErrorResponseSource],
  ] as const) {
    assert.equal(
      source.includes('fileUrl'),
      false,
      `${name} must not expose fileUrl in public disability material response`,
    );
  }

  for (const [name, source] of [
    ['shared-kernel contracts', sharedKernelContractsSource],
    ['admin disability controller', adminControllerSource],
    ['miniapp disability controller', miniappControllerSource],
    ['admin disability application service', adminApplicationServiceSource],
    ['miniapp disability application service', miniappApplicationServiceSource],
    ['admin disability DTO alias', adminDisabilityDtoSource],
    ['miniapp disability DTO alias', miniappDisabilityDtoSource],
    ['disability error mapper', disabilityErrorMapperSource],
    ['disability error response', disabilityErrorResponseSource],
    ['disability domain service', domainServiceSource],
    ['material access controller', materialAccessControllerSource],
    ['material access service', materialAccessServiceSource],
  ] as const) {
    for (const forbidden of ['storageRef', 'storageProvider', 'objectKey', 'bucket', 'signedUrl', 'internalPath']) {
      assert.equal(
        source.includes(forbidden),
        false,
        `${name} must not expose private material storage field ${forbidden}`,
      );
    }
  }
}

function runStatusAndSecretValueGuard() {
  const prismaRepositorySource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts',
  );
  const allowedStatuses = [
    AuditStatus.PlatformPending,
    AuditStatus.Approved,
    AuditStatus.Rejected,
  ];

  assert.deepEqual(allowedStatuses, ['platform_pending', 'approved', 'rejected']);
  for (const forbidden of ['not_submitted', 'objectKey', 'signature=', 'secret=', 'oss://']) {
    assert.equal(
      prismaRepositorySource.includes(forbidden),
      false,
      `Production Prisma runtime source must not contain ${forbidden}`,
    );
  }
}

function runMaterialAccessUrlSafetyGuard() {
  for (const safeUrl of [
    '/materials/a.png',
    'https://assets.example.com/materials/a.png',
  ]) {
    assert.equal(isSafePublicMaterialUrl(safeUrl), true, `${safeUrl} should be accepted`);
  }

  for (const unsafeUrl of [
    '/materials/a.png?signature=abc',
    '/materials/a.png?objectKey=x',
    '/materials/a.png?signed_url=x',
    'https://assets.example.com/materials/a.png?signature=abc',
    'https://assets.example.com/materials/a.png?objectKey=x',
    'https://assets.example.com/materials/a.png?signed_url=x',
    '//assets.example.com/materials/a.png',
  ]) {
    assert.equal(isSafePublicMaterialUrl(unsafeUrl), false, `${unsafeUrl} should be rejected`);
  }
}

function runPrismaCountPrepGuard() {
  const domainServiceSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.domain-service.ts',
  );
  const adminApplicationServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/disability-certifications/disability-certification.application-service.ts',
  );
  const prismaRepositorySource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts',
  );

  assert.equal(
    domainServiceSource.includes('this.repository.search({'),
    true,
    'Disability certification list query should be delegated to repository search for pushdown',
  );
  assert.equal(
    adminApplicationServiceSource.includes('result.items.slice('),
    false,
    'Admin disability certification list must not paginate again after repository pushdown',
  );
  assert.equal(
    prismaRepositorySource.includes('disabilityCertificationApplication.count'),
    true,
    'Prisma repository should push count queries down for disability certification list',
  );
  assert.equal(
    adminApplicationServiceSource.includes('MAX_ADMIN_DISABILITY_CERTIFICATION_PAGE_SIZE = 100'),
    true,
    'Admin disability certification list must keep a bounded pageSize before repository pushdown',
  );
  assert.equal(
    prismaRepositorySource.includes('skip: (page - 1) * pageSize'),
    true,
    'Prisma repository should push pagination skip down',
  );
  assert.equal(
    prismaRepositorySource.includes('take: pageSize'),
    true,
    'Prisma repository should push pagination take down',
  );
  assert.equal(
    prismaRepositorySource.includes('countByStatus'),
    false,
    'Prisma repository must not locally reimplement statusCounts before the repository list query contract is split',
  );
}

function runRbacRegistrySourceGuard() {
  const appFiles = listTypeScriptFiles(readWorkspaceDirectory('apps/api/src/modules/apps'));
  const rawRolePattern = /['"`](platform_admin|enterprise_admin|enterprise_hr)['"`]/;
  const routePermissionPattern = /@RequireRoutePermission\(\s*['"`]([^'"`]+)['"`]\s*\)/g;
  const stringLiteralPattern = /['"`]([^'"`]+)['"`]/g;
  const registeredRouteKeys = new Set(Object.keys(RBAC_P0_ROUTE_PERMISSIONS));
  const rawPermissionCodes = new Set([
    ...Object.values(PlatformPermissionCode),
    ...Object.values(EnterprisePermissionCode),
  ]);

  assert.equal(rawPermissionCodes.has('enterprise.application.view'), true);
  assert.equal(rawPermissionCodes.has('enterprise.applications.list'), false);
  assert.equal(registeredRouteKeys.has('enterprise.applications.list'), true);

  for (const file of appFiles) {
    const source = readWorkspaceFile(file);

    for (const match of source.matchAll(stringLiteralPattern)) {
      assert.equal(
        rawPermissionCodes.has(match[1]),
        false,
        `${file} must not inline raw permission strings outside the RBAC route registry`,
      );
    }

    for (const match of source.matchAll(routePermissionPattern)) {
      assert.equal(
        registeredRouteKeys.has(match[1]),
        true,
        `${file} must only declare RequireRoutePermission keys registered in the RBAC route registry`,
      );
    }

    if (file.endsWith('.controller.ts')) {
      assert.equal(
        source.includes('PermissionCode') || source.includes('RoleCode'),
        false,
        `${file} must not bypass the RBAC route registry from controller code`,
      );
      assert.equal(
        rawRolePattern.test(source),
        false,
        `${file} must not inline raw role names in controller code`,
      );
    }
  }
}

async function runHealthStartupGuard() {
  const controller = new HealthController({
    collect: async () => {
      throw new Error('diagnostics provider unavailable');
    },
  });

  const health = await controller.getHealth();
  assert.equal(health.ok, true);
  assert.equal(health.service, 'nuanyi-api');
  assert.equal(health.sampleStatus, 'submitted');
  assert.deepEqual(health.diagnostics, [
    {
      key: 'foundation.diagnostics',
      status: 'degraded',
      details: {
        reason: 'diagnostics collect failed',
      },
    },
  ]);
}

async function main() {
  runSourceBoundaryGuard();
  runStatusAndSecretValueGuard();
  runMaterialAccessUrlSafetyGuard();
  runPrismaCountPrepGuard();
  runRbacRegistrySourceGuard();
  await runHealthStartupGuard();
  console.log('disability certification production guard passed');
}

void main();
