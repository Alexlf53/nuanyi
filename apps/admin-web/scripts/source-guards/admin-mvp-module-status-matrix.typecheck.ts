import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

type ModuleStatus = 'runtime 已接' | 'readiness/guard' | '页面壳/占位' | '后续债务';

const adminMvpModuleStatusMatrix = [
  {
    route: '/dashboard',
    status: 'runtime 已接',
    note: '工作台消费真实待办聚合 API；数据范围由 API/session 决定。',
  },
  {
    route: '/audit/company-onboarding',
    status: 'runtime 已接',
    note: '企业入驻审核列表、详情、日志、通过/驳回已接；adapter legacy request helper 和真实 data scope 是后续债务。',
  },
  {
    route: '/audit/job-postings',
    status: 'runtime 已接',
    note: '职位审核列表、详情、日志、通过/驳回已接；真实 RBAC/data scope 仍是 readiness。',
  },
  {
    route: '/audit/disability-certifications',
    status: 'runtime 已接',
    note: '残疾证审核列表、详情、日志、通过/驳回和受控材料入口已接；材料访问稳定性仍依赖 API/session/OSS provider。',
  },
  {
    route: '/leads',
    status: 'runtime 已接',
    note: '投递线索池列表、详情、分配、跟进、完单已接；不等于投递/面试完整闭环。',
  },
  {
    route: '/settings/roles',
    status: 'runtime 已接',
    note: '角色权限页消费真实 RBAC API，并沿用 session permissions gate。',
  },
  {
    route: '/settings/logs',
    status: 'runtime 已接',
    note: '操作日志页消费服务端分页查询，不承载业务判断。',
  },
  {
    route: '/settings/configs',
    status: 'runtime 已接',
    note: '系统配置页消费真实配置查询与更新 API。',
  },
  {
    route: '/risk',
    status: 'runtime 已接',
    note: '风控中心消费真实风险事件、规则与人工处置 API。',
  },
] as const satisfies ReadonlyArray<{
  route: string;
  status: ModuleStatus;
  note: string;
}>;

const runtimePageFiles = {
  dashboard: 'src/features/platform-pages/dashboard/dashboard-page.tsx',
  companyAudit: 'src/features/platform-pages/audit/audit-page.tsx',
  jobAudit: 'src/features/platform-pages/audit/job-audit-page.tsx',
  disabilityAudit: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  leads: 'src/features/platform-pages/leads/leads-page.tsx',
  risk: 'src/features/platform-pages/risk/risk-page.tsx',
  settingsRoles: 'src/features/platform-pages/settings/roles-page.tsx',
  settingsLogs: 'src/features/platform-pages/settings/logs-page.tsx',
  settingsConfigs: 'src/features/platform-pages/settings/configs-page.tsx',
} as const;

const guardFiles = {
  flowTruthGate: 'src/features/platform-pages/shared/admin-mvp-flow-truth-gate.typecheck.ts',
  leadsRiskSettings: 'scripts/source-guards/admin-leads-risk-settings.typecheck.ts',
  rbacConsumption: 'src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts',
} as const;

const runtimeSources = Object.fromEntries(
  Object.entries(runtimePageFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof runtimePageFiles, string>;

const guardSources = Object.fromEntries(
  Object.entries(guardFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof guardFiles, string>;

const requiredRoutes = [
  '/dashboard',
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
  '/leads',
  '/settings/roles',
  '/settings/logs',
  '/settings/configs',
  '/risk',
] as const;

requiredRoutes.forEach((route) => {
  if (!adminMvpModuleStatusMatrix.some((item) => item.route === route)) {
    throw new Error(`Admin MVP module status matrix is missing route: ${route}`);
  }
});

const misleadingCompletionCopies = [
  '全量模块完成',
  '全量完成',
  '生产闭环',
  '生产能力已完成',
  '完整闭环',
  '全部模块已收口',
] as const;

Object.entries(runtimeSources).forEach(([label, source]) => {
  misleadingCompletionCopies.forEach((forbiddenCopy) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`${label} must not overstate platform MVP module completion: ${forbiddenCopy}`);
    }
  });
});

[
  runtimeSources.settingsLogs,
  runtimeSources.settingsConfigs,
  runtimeSources.risk,
].forEach((source) => {
  misleadingCompletionCopies.forEach((forbiddenCopy) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`Settings logs/configs/risk shells must not claim production completion: ${forbiddenCopy}`);
    }
  });
});

const diagnosticsUiTokens = [
  'diagnostics',
  'runtimeEnforced',
  'gapMatrix',
  'availableActions',
  'disabledReason',
] as const;

Object.entries(runtimeSources).forEach(([label, source]) => {
  diagnosticsUiTokens.forEach((forbiddenToken) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not control module status UI with readiness/RBAC diagnostics: ${forbiddenToken}`);
    }
  });
});

if (!adminMvpModuleStatusMatrix.some((item) => item.note.includes('不等于投递/面试完整闭环'))) {
  throw new Error('Admin MVP module status matrix must keep lead/interview boundary note: 不等于投递/面试完整闭环');
}

[
  '投递模块已完成',
  '面试模块已完成',
  '投递/面试模块已完成',
].forEach((requiredGuardToken) => {
  if (!guardSources.flowTruthGate.includes(requiredGuardToken)) {
    throw new Error(`MVP flow truth gate must keep lead/interview completion-overstatement guard: ${requiredGuardToken}`);
  }
});
