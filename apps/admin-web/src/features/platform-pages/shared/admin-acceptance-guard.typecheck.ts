import { ApplicationStatus } from '@nuanyi/shared-kernel';
import { readFileSync } from 'node:fs';
import {
  isResumeMatchingSlaOverdue,
  leadPoolActionMatrix,
  leadPoolWorkflowStatuses,
  leadStatusBadgeMetaMap,
  leadStatusLabelMap,
} from '../leads/lead-pool-api';
import {
  DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT,
  DISABILITY_CERTIFICATION_AUDIT_REAL_API_CONTRACT,
  DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  disabilityCertificationAuditApiEndpoints,
} from '../audit/disability-certification-audit-api';
import {
  adminAuditShellCandidatePages,
  adminAuditShellComponentizationBoundaries,
} from './audit-shell-componentization-boundary';

const leadsPageSource = readFileSync(new URL('../leads/leads-page.tsx', import.meta.url), 'utf8');
const leadPoolAdapterSource = readFileSync(new URL('../leads/lead-pool-api.ts', import.meta.url), 'utf8');
const leadPoolContractSource = readFileSync(new URL('../leads/lead-pool-contract.ts', import.meta.url), 'utf8');
const leadPoolPolicySource = readFileSync(new URL('../leads/lead-pool-policy.ts', import.meta.url), 'utf8');
const leadPoolMetaSource = readFileSync(new URL('../leads/lead-pool-meta.ts', import.meta.url), 'utf8');
const leadPoolMapperSource = readFileSync(new URL('../leads/lead-pool-mapper.ts', import.meta.url), 'utf8');
const leadPoolApiClientSource = readFileSync(new URL('../leads/lead-pool-api-client.ts', import.meta.url), 'utf8');
const adminApiClientSource = readFileSync(new URL('./admin-api-client.ts', import.meta.url), 'utf8');
const leadPoolActionApiSource = readFileSync(new URL('../leads/lead-pool-action-api.ts', import.meta.url), 'utf8');
const leadPoolMockSource = readFileSync(new URL('../leads/lead-pool-mock.ts', import.meta.url), 'utf8');
const companyAuditPageSource = readFileSync(new URL('../audit/audit-page.tsx', import.meta.url), 'utf8');
const companyAuditTableSource = readFileSync(new URL('../audit/company-audit-table.tsx', import.meta.url), 'utf8');
const jobAuditPageSource = readFileSync(new URL('../audit/job-audit-page.tsx', import.meta.url), 'utf8');
const jobAuditTableSource = readFileSync(new URL('../audit/job-audit-table.tsx', import.meta.url), 'utf8');
const leadPoolActionRendererSource = readFileSync(new URL('../leads/lead-pool-action-renderer.tsx', import.meta.url), 'utf8');
const disabilityCertificationAuditPageSource = readFileSync(
  new URL('../audit/disability-certification-audit-page.tsx', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditAdapterSource = readFileSync(
  new URL('../audit/disability-certification-audit-api.ts', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditTypesSource = readFileSync(
  new URL('../audit/disability-certification-audit-types.ts', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditClientSource = readFileSync(
  new URL('../audit/disability-certification-audit-client.ts', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditMapperSource = readFileSync(
  new URL('../audit/disability-certification-audit-mapper.ts', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditFixtureSource = readFileSync(
  new URL('../audit/disability-certification-audit-fixture.ts', import.meta.url),
  'utf8',
);
const auditDemoEmptyErrorGuardSource = readFileSync(
  new URL('../audit/audit-demo-empty-error-state-guard.typecheck.ts', import.meta.url),
  'utf8',
);
const companyOnboardingDemoChecklistSource = readFileSync(
  new URL('../audit/company-onboarding-demo-checklist.typecheck.ts', import.meta.url),
  'utf8',
);

function assertSharedTableActionRows(label: string, source: string) {
  const actionRows = Array.from(source.matchAll(/<AdminTableActionRow>[\s\S]*?<\/AdminTableActionRow>/g));

  if (actionRows.length === 0) {
    throw new Error(`Acceptance guard: ${label} must use shared table action row.`);
  }

  actionRows.forEach((match, index) => {
    const rowSource = match[0];

    if (!rowSource.includes('AdminTableActionButton')) {
      throw new Error(`Acceptance guard: ${label} action row ${index + 1} must use shared table action button.`);
    }

    if (rowSource.includes('icon=')) {
      throw new Error(`Acceptance guard: ${label} action row ${index + 1} must not render icons.`);
    }

    if (/<Button[\s\S]*type="link"/.test(rowSource)) {
      throw new Error(`Acceptance guard: ${label} action row ${index + 1} must not inline AntD link Button.`);
    }

    if (/<Link[\s\S]*href=/.test(rowSource)) {
      throw new Error(`Acceptance guard: ${label} action row ${index + 1} navigation must use AdminTableActionButton href.`);
    }
  });
}

const expectedLeadStatuses = ['pending_assignment', 'pending_follow', 'following', 'completed'] as const;

if (leadPoolWorkflowStatuses.join(',') !== expectedLeadStatuses.join(',')) {
  throw new Error('Acceptance guard: lead pool workflow status set drifted.');
}

expectedLeadStatuses.forEach((status) => {
  if (!leadStatusLabelMap[status] || !leadStatusBadgeMetaMap[status]) {
    throw new Error(`Acceptance guard: lead status meta is missing: ${status}`);
  }
});

const expectedLeadActionMatrix = {
  pending_assignment: ['assign', 'view'],
  pending_follow: ['reassign', 'followup', 'view'],
  following: ['followup', 'complete', 'view'],
  completed: ['view'],
} as const;

Object.entries(expectedLeadActionMatrix).forEach(([status, actions]) => {
  const actualActions = leadPoolActionMatrix[status as keyof typeof leadPoolActionMatrix];

  if (actualActions.join(',') !== actions.join(',')) {
    throw new Error(`Acceptance guard: lead action matrix drifted for ${status}.`);
  }
});

[
  'continue_processing',
  'ContinueProcessing',
  '联系成功',
  '联系失败',
  'no_show',
  '爽约',
  'completed_reason',
].forEach((forbiddenToken) => {
  if (
    leadsPageSource.includes(forbiddenToken) ||
    leadPoolAdapterSource.includes(forbiddenToken) ||
    leadPoolContractSource.includes(forbiddenToken) ||
    leadPoolPolicySource.includes(forbiddenToken) ||
    leadPoolMetaSource.includes(forbiddenToken) ||
    leadPoolMapperSource.includes(forbiddenToken) ||
    leadPoolApiClientSource.includes(forbiddenToken) ||
    leadPoolActionApiSource.includes(forbiddenToken) ||
    leadPoolMockSource.includes(forbiddenToken)
  ) {
    throw new Error(`Acceptance guard: lead pool MVP state boundary regressed: ${forbiddenToken}`);
  }
});

[
  ['lead-pool-contract.ts', leadPoolContractSource, 'LeadPoolApiAdapter'],
  ['lead-pool-policy.ts', leadPoolPolicySource, 'LEAD_POOL_ACTION_REAL_API_POLICY'],
  ['lead-pool-meta.ts', leadPoolMetaSource, 'leadPoolActionMatrix'],
  ['lead-pool-mapper.ts', leadPoolMapperSource, 'mapApplicationLeadForDisplay'],
  ['lead-pool-api-client.ts', leadPoolApiClientSource, 'requestAdminJson'],
  ['admin-api-client.ts', adminApiClientSource, 'requestAdminJson'],
  ['lead-pool-action-api.ts', leadPoolActionApiSource, 'applicationLeadActionsApi'],
  ['lead-pool-mock.ts', leadPoolMockSource, 'mockLeadPoolApi'],
].forEach(([fileName, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`Acceptance guard: lead pool adapter split boundary is missing ${requiredToken} in ${fileName}.`);
  }
});

[
  'requestJson',
  'buildLeadPoolActionPath',
  'const mockLeadDetails',
  'mockLeadPoolApi',
  'applicationLeadActionsApi',
].forEach((forbiddenToken) => {
  if (leadPoolMapperSource.includes(forbiddenToken)) {
    throw new Error(`Acceptance guard: lead pool mapper absorbed non-mapper code: ${forbiddenToken}`);
  }
});

[
  'const mockLeadDetails',
  'mockLeadPoolApi',
  'mapApplicationLeadForDisplay',
  'buildLeadPoolActionPath',
  'applicationLeadActionsApi',
].forEach((forbiddenToken) => {
  if (leadPoolApiClientSource.includes(forbiddenToken)) {
    throw new Error(`Acceptance guard: lead pool API client absorbed non-client code: ${forbiddenToken}`);
  }
});

[
  'requestJson',
  'buildLeadPoolActionPath',
  'applicationLeadActionsApi',
  'mapApplicationLeadForDisplay',
].forEach((forbiddenToken) => {
  if (leadPoolMockSource.includes(forbiddenToken)) {
    throw new Error(`Acceptance guard: lead pool mock absorbed non-mock code: ${forbiddenToken}`);
  }
});

[
  'buildApplicationLeadListPath',
  'const mockLeadDetails',
  'mockLeadPoolApi',
].forEach((forbiddenToken) => {
  if (leadPoolActionApiSource.includes(forbiddenToken)) {
    throw new Error(`Acceptance guard: lead pool action API absorbed non-action code: ${forbiddenToken}`);
  }
});

[
  'completionReason',
  '备注不随本次完单提交',
  'getSafeLeadPoolActionErrorMessage',
  'getSafeLeadPoolReadErrorMessage',
  'shouldKeepActionDetailAfterRefresh',
].forEach((requiredToken) => {
  if (!leadsPageSource.includes(requiredToken) && !leadPoolAdapterSource.includes(requiredToken)) {
    throw new Error(`Acceptance guard: lead pool acceptance token is missing: ${requiredToken}`);
  }
});

[
  'leadStatus: actionDetail.leadStatus',
  'currentStaff: actionDetail.currentStaff',
  'actionDetail.followRecords.length > refreshedDetail.followRecords.length',
  'actionDetail.operationLogs.length > refreshedDetail.operationLogs.length',
].forEach((forbiddenToken) => {
  if (leadsPageSource.includes(forbiddenToken)) {
    throw new Error(`Acceptance guard: API refresh detail must not be silently overridden: ${forbiddenToken}`);
  }
});

if (!isResumeMatchingSlaOverdue(ApplicationStatus.Submitted, 49)) {
  throw new Error('Acceptance guard: submitted resume SLA must be red after more than 2 days.');
}

if (!isResumeMatchingSlaOverdue(ApplicationStatus.Viewed, 49)) {
  throw new Error('Acceptance guard: viewed resume SLA must be red after more than 2 days.');
}

if (isResumeMatchingSlaOverdue(ApplicationStatus.InterviewInvited, 72)) {
  throw new Error('Acceptance guard: interview invited must not trigger resume matching SLA red rule.');
}

if (DISABILITY_CERTIFICATION_AUDIT_SOURCE !== 'api') {
  throw new Error('Acceptance guard: disability certification audit must prefer real API after contract lands.');
}

[
  'GET /api/v1/admin/disability-certification-audit-tasks',
  'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId',
  'POST /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/reviews',
  'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/logs',
  'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/status-history',
].forEach((requiredToken) => {
  if (
    !JSON.stringify(DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT).includes(requiredToken) ||
    !JSON.stringify(DISABILITY_CERTIFICATION_AUDIT_REAL_API_CONTRACT).includes(requiredToken) ||
    !JSON.stringify(disabilityCertificationAuditApiEndpoints).includes(requiredToken)
  ) {
    throw new Error(`Acceptance guard: disability certification real API token is missing: ${requiredToken}`);
  }
});

[
  'permissionCode',
  'PermissionCode',
  'canApprove',
  'canReject',
].forEach((forbiddenToken) => {
  if (
    disabilityCertificationAuditPageSource.includes(forbiddenToken) ||
    disabilityCertificationAuditAdapterSource.includes(forbiddenToken)
  ) {
    throw new Error(`Acceptance guard: disability certification pending shell regressed: ${forbiddenToken}`);
  }
});

[
  'disabilityCertificationAuditApi.logDetail',
  'ReviewLogDrawer',
  'getSafeDisabilityCertificationAuditErrorMessage',
  'buildCountedAdminTabItems(disabilityCertificationAuditTabs, tabCounts)',
  'AdminTableActionButton',
].forEach((requiredCopy) => {
  if (!disabilityCertificationAuditPageSource.includes(requiredCopy)) {
    throw new Error(`Acceptance guard: disability certification real API page token is missing: ${requiredCopy}`);
  }
});

[
  ['types', disabilityCertificationAuditTypesSource, "from '@nuanyi/shared-kernel'"],
  ['client', disabilityCertificationAuditClientSource, 'requestAdminJson'],
  ['shared-client', adminApiClientSource, 'buildAdminApiUrl'],
  ['mapper', disabilityCertificationAuditMapperSource, 'mapListItemForDisplay'],
  ['fixture', disabilityCertificationAuditFixtureSource, 'devFallbackDisabilityCertificationAuditReadApi'],
  ['facade', disabilityCertificationAuditAdapterSource, "process.env.NODE_ENV !== 'production'"],
  ['facade', disabilityCertificationAuditAdapterSource, "NEXT_PUBLIC_ADMIN_DISABILITY_AUDIT_DEV_FALLBACK === 'true'"],
].forEach(([boundary, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`Acceptance guard: disability certification split adapter token is missing ${requiredToken} in ${boundary}.`);
  }
});

[
  'requestJson',
  'fetch(',
  'review(certificationId',
].forEach((forbiddenToken) => {
  if (disabilityCertificationAuditFixtureSource.includes(forbiddenToken)) {
    throw new Error(`Acceptance guard: disability certification dev fixture must not absorb API/action code: ${forbiddenToken}`);
  }
});

[
  'disabilityCertificationAuditApi.approve',
  'disabilityCertificationAuditApi.reject',
  'runReviewAction',
].forEach((requiredToken) => {
  if (!disabilityCertificationAuditPageSource.includes(requiredToken)) {
    throw new Error(`Acceptance guard: disability certification review action token is missing: ${requiredToken}`);
  }
});

[
  'AdminStatusTabs',
  'CompanyAuditTable',
  'CompanyAuditLogDrawer',
].forEach((requiredToken) => {
  if (!companyAuditPageSource.includes(requiredToken)) {
    throw new Error(`Acceptance guard: company onboarding audit shell token is missing: ${requiredToken}`);
  }
});

[
  'getSafeCompanyOnboardingAuditErrorMessage',
  '审核日志加载失败，请稍后重试',
  'enableThirdPartyVerification',
  'enablePlatformAudit',
].forEach((requiredToken) => {
  if (!companyOnboardingDemoChecklistSource.includes(requiredToken)) {
    throw new Error(`Acceptance guard: company onboarding demo checklist token is missing: ${requiredToken}`);
  }
});

[
  '审核任务加载失败',
  '暂无符合条件的企业入驻审核任务',
  '暂无职位发布审核任务',
  'requestAdminJson<T>(',
  "source: '/api/:path*'",
  '确认批量通过企业入驻审核？',
  '确认通过职位发布审核？',
].forEach((requiredToken) => {
  if (!auditDemoEmptyErrorGuardSource.includes(requiredToken)) {
    throw new Error(`Acceptance guard: audit demo empty/error state token is missing: ${requiredToken}`);
  }
});

[
  ['company onboarding audit table', companyAuditTableSource],
  ['job audit table', jobAuditTableSource],
  ['disability certification audit table', disabilityCertificationAuditPageSource],
  ['resume matching lead table', leadPoolActionRendererSource],
].forEach(([label, source]) => {
  assertSharedTableActionRows(label, source);
});

[
  ['job audit page', jobAuditPageSource, 'jobAuditTabs'],
  ['disability certification audit page', disabilityCertificationAuditPageSource, 'disabilityCertificationAuditTabs'],
  ['resume matching lead page', leadsPageSource, 'leadStatusTabItems'],
].forEach(([label, source, itemsToken]) => {
  const usesSharedCountedTabs = source.includes('<AdminCountedTabs') && source.includes(`items={${itemsToken}}`) && source.includes('counts={tabCounts}');
  const usesInlineCountedItems = source.includes(`buildCountedAdminTabItems(${itemsToken}, tabCounts)`);

  if (!usesSharedCountedTabs && !usesInlineCountedItems) {
    throw new Error(`Acceptance guard: ${label} must use AdminCountedTabs or counted tab helper.`);
  }
});

[
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
].forEach((route) => {
  if (!adminAuditShellCandidatePages.some((page) => page.route === route)) {
    throw new Error(`Acceptance guard: audit shell candidate route is missing: ${route}`);
  }
});

const expectedAuditShellBoundaryModes = [
  ['logs', true],
  ['status_display', true],
  ['audit_type', false],
  ['actions', true],
] as const;

expectedAuditShellBoundaryModes.forEach(([key, expectedReusable]) => {
  const boundary = adminAuditShellComponentizationBoundaries.find((item) => item.key === key);

  if (!boundary || boundary.reusable !== expectedReusable) {
    throw new Error(`Acceptance guard: audit shell boundary drifted: ${key}`);
  }
});
