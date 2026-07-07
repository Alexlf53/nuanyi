import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const pageSourceFiles = {
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadActionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  settingsLogsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  settingsConfigsPage: 'src/features/platform-pages/settings/configs-page.tsx',
  riskPage: 'src/features/platform-pages/risk/risk-page.tsx',
} as const;

const supportSourceFiles = {
  permissionFacade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  permissionSourceGuard: 'scripts/source-guards/admin-rbac-permission-source-smoke-matrix.typecheck.ts',
  rbacConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts',
  moduleStatusMatrixGuard: 'scripts/source-guards/admin-mvp-module-status-matrix.typecheck.ts',
  rbacSafeCopyGuard: 'src/features/platform-pages/shared/admin-rbac-safe-copy.typecheck.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  disabilityApi: 'src/features/platform-pages/audit/disability-certification-audit-api.ts',
  leadActionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  leadActionApi: 'src/features/platform-pages/leads/lead-pool-action-api.ts',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  leadUowReadinessGuard: 'src/features/platform-pages/leads/lead-uow-consumption-readiness.typecheck.ts',
  leadSmokeAuditGuard: 'src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts',
  leadsRiskSettingsGuard: 'scripts/source-guards/admin-leads-risk-settings.typecheck.ts',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

const adminRbacProductionReadinessMatrix = [
  {
    route: '/audit/disability-certifications',
    runtimeState: 'runtime 已接',
    readinessBoundary: 'dataScope/reviewerScope/availableActions only adapter/facade/view model',
    pageContract: 'page consumes review action state and safeMessage only',
  },
  {
    route: '/leads',
    runtimeState: 'runtime 已接',
    readinessBoundary: 'dataScope/availableActions only adapter/facade/view model',
    pageContract: 'page consumes action result, action matrix, disabled state, refresh result, and safeMessage only',
  },
  {
    route: '/settings/logs',
    runtimeState: '页面壳/占位',
    readinessBoundary: 'not production audit log capability',
    pageContract: 'display shell only',
  },
  {
    route: '/settings/configs',
    runtimeState: '页面壳/占位',
    readinessBoundary: 'not production config center',
    pageContract: 'display shell only',
  },
  {
    route: '/risk',
    runtimeState: '页面壳/占位',
    readinessBoundary: 'not production risk review capability',
    pageContract: 'display shell only',
  },
] as const;

[
  '/audit/disability-certifications',
  '/leads',
  '/settings/logs',
  '/settings/configs',
  '/risk',
].forEach((route) => {
  if (!adminRbacProductionReadinessMatrix.some((item) => item.route === route)) {
    throw new Error(`Admin RBAC production readiness matrix is missing route: ${route}`);
  }
});

[
  pageSources.disabilityAuditPage,
  pageSources.leadsPage,
  pageSources.leadActionRenderer,
].forEach((source) => {
  [
    'dataScope',
    'reviewerScope',
    'reviewerDataScope',
    'availableActions',
    'permissions.includes',
    'session.permissions',
    'session.roles',
    'runtimeEnforced',
    'productionReady',
    'policySource',
    'realPermissionSource',
    'preflight',
    'blockerCounts',
    'diagnostics',
    'gapMatrix',
    'internalRoleMap',
    'permissionCode',
    'PermissionCode',
    'PlatformPermissionCode',
  ].forEach((forbiddenToken) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`Audit/lead pages must not consume RBAC production readiness raw fields: ${forbiddenToken}`);
    }
  });
});

[
  ['disability audit page', pageSources.disabilityAuditPage, 'getSafeDisabilityCertificationAuditErrorMessage(error'],
  ['lead page', pageSources.leadsPage, 'getSafeLeadPoolActionErrorMessage(error)'],
  ['lead page refresh safe copy', pageSources.leadsPage, "getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试')"],
  ['lead action renderer', pageSources.leadActionRenderer, 'canUseLeadActionPermission(action, permissionSession)'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must consume facade/view model safe result, not raw RBAC source: ${requiredToken}`);
  }
});

[
  ['disability policy', supportSources.disabilityPolicy, 'canUseAuditReviewPermission(session)'],
  ['disability review action state', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
  ['disability API safe error', supportSources.disabilityApi, 'getSafeDisabilityCertificationAuditErrorMessage'],
  ['lead action API mapper', supportSources.leadActionApi, 'return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));'],
  ['lead action safe error', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['permission facade', supportSources.permissionFacade, 'canUseAuditReviewPermission'],
  ['permission facade', supportSources.permissionFacade, 'canUseLeadActionPermission'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must remain the adapter/facade/view model readiness boundary: ${requiredToken}`);
  }
});

[
  '生产 RBAC 已完成',
  '生产RBAC已完成',
  '权限已全量启用',
  '真实权限源已完成',
  '策略源已完成',
  '生产审计日志已完成',
  '审计日志生产闭环',
  '生产配置中心已完成',
  '风控生产闭环',
  '风控闭环已完成',
  '生产能力已完成',
].forEach((forbiddenCopy) => {
  [
    ['settings logs page', pageSources.settingsLogsPage],
    ['settings configs page', pageSources.settingsConfigsPage],
    ['risk page', pageSources.riskPage],
  ].forEach(([label, source]) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`${label} must not overstate production capability: ${forbiddenCopy}`);
    }
  });
});

[
  ['settings logs page', pageSources.settingsLogsPage, '操作日志只做展示'],
  ['settings logs page', pageSources.settingsLogsPage, '不能反向驱动业务状态'],
  ['settings configs page', pageSources.settingsConfigsPage, '配置项和启用状态仅为 UI mock'],
  ['settings configs page', pageSources.settingsConfigsPage, '正式系统配置契约后续应由公共底座/API 承接'],
  ['risk page', pageSources.riskPage, '风控能力后续接入前不伪造验收数据'],
  ['risk page', pageSources.riskPage, '暂不代表真实风险复核数据'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep facade/readiness/guard production boundary copy: ${requiredToken}`);
  }
});

[
  'availableActions',
  'disabledReason',
  'dataScope',
  'reviewerScope',
  'diagnostics',
  'runtimeEnforced',
  'productionReady',
].forEach((requiredToken) => {
  const guardText = [
    supportSources.permissionSourceGuard,
    supportSources.rbacConsumptionGuard,
    supportSources.rbacSafeCopyGuard,
    supportSources.leadUowReadinessGuard,
  ].join('\n');

  if (!guardText.includes(requiredToken) && !JSON.stringify(adminRbacProductionReadinessMatrix).includes(requiredToken)) {
    throw new Error(`RBAC readiness guard family must keep production source boundary token: ${requiredToken}`);
  }
});

[
  'real permission source readiness only',
  'real permission source/readiness internals',
  'permission source consumption boundary',
].forEach((requiredPermissionSourceToken) => {
  if (!supportSources.permissionSourceGuard.includes(requiredPermissionSourceToken)) {
    throw new Error(
      `Permission source smoke guard must keep safe permission source boundary wording: ${requiredPermissionSourceToken}`,
    );
  }
});

[
  '/settings/logs',
  '/settings/configs',
  '/risk',
  '页面壳/占位',
  '操作日志页只做展示骨架',
  '不代表生产配置中心',
  '暂不代表真实风险复核数据',
].forEach((requiredToken) => {
  if (!supportSources.moduleStatusMatrixGuard.includes(requiredToken)) {
    throw new Error(`Module matrix must keep settings/risk production readiness gap: ${requiredToken}`);
  }
});

[
  'operationLogs',
  '等待真实 API 返回操作日志',
  '操作日志占位',
].forEach((requiredToken) => {
  if (!supportSources.leadSmokeAuditGuard.includes(requiredToken)) {
    throw new Error(`Lead smoke guard must keep audit log production gap: ${requiredToken}`);
  }
});

[
  '操作日志只做展示',
  '不能反向驱动业务状态',
  '日志驱动',
].forEach((requiredToken) => {
  if (!supportSources.leadsRiskSettingsGuard.includes(requiredToken)) {
    throw new Error(`Settings logs guard must keep non-production audit boundary: ${requiredToken}`);
  }
});
