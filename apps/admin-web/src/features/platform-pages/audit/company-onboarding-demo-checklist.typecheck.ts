import { readFileSync } from 'node:fs';

const auditPageSource = readFileSync(new URL('./audit-page.tsx', import.meta.url), 'utf8');
const detailPageSource = readFileSync(new URL('./company-detail-page.tsx', import.meta.url), 'utf8');
const hookSource = readFileSync(new URL('./use-company-onboarding-audit.ts', import.meta.url), 'utf8');
const apiSource = readFileSync(new URL('./company-onboarding-api.ts', import.meta.url), 'utf8');
const modelSource = readFileSync(new URL('./audit.model.tsx', import.meta.url), 'utf8');
const logDrawerSource = readFileSync(new URL('./company-audit-log-drawer.tsx', import.meta.url), 'utf8');

[
  ['company audit list page safe review failure', auditPageSource, 'messageApi.error(getReviewErrorMessage(error))'],
  ['company audit list page safe list failure', auditPageSource, 'messageApi.error(errorMessage)'],
  ['company audit batch approve confirm', auditPageSource, "title: '确认批量通过企业入驻审核？'"],
  ['company audit batch approve success copy', auditPageSource, 'messageApi.success(`已批量通过 ${approvedCount} 家企业`)'],
  ['company audit detail page safe review failure', detailPageSource, 'messageApi.error(getReviewErrorMessage(error))'],
  ['company audit detail page safe detail failure', detailPageSource, 'messageApi.error(nextErrorMessage)'],
  ['company audit detail page approve confirm', detailPageSource, "title: '确认通过企业入驻审核？'"],
  ['company audit detail page approve success redirect', detailPageSource, "router.push('/audit/company-onboarding')"],
  ['company audit detail page reject success redirect', detailPageSource, "router.push('/audit/company-onboarding')"],
  ['company audit list error empty state copy', auditPageSource, '<Text type="secondary">审核任务加载失败</Text>'],
  ['company audit empty state copy', auditPageSource, '暂无符合条件的企业入驻审核任务'],
  ['company log hook safe fallback helper', hookSource, "getSafeCompanyOnboardingAuditErrorMessage(error, '审核日志加载失败，请稍后重试')"],
  ['company log safe error toast', auditPageSource, 'messageApi.error(logErrorMessage)'],
  ['company API safe error helper', apiSource, 'export function getSafeCompanyOnboardingAuditErrorMessage('],
  ['company API shared proxy client', apiSource, 'requestAdminJson<T>('],
  ['company API shared admin base url', apiSource, 'getAdminSessionAccountId'],
  ['company review log drawer shared boundary', logDrawerSource, 'ReviewLogDrawer'],
  ['company audit policy summary field', modelSource, 'auditPolicySummary'],
  ['company third-party flag seam', modelSource, 'enableThirdPartyVerification'],
  ['company platform-audit flag seam', modelSource, 'enablePlatformAudit'],
].forEach(([label, source, requiredToken]) => {
  if (!(source as string).includes(requiredToken as string)) {
    throw new Error(`Company onboarding demo checklist is missing: ${label} -> ${requiredToken}`);
  }
});

[
  'messageApi.error(error)',
  'messageApi.error(String(',
  'messageApi.error(error?.message',
  'messageApi.error(raw',
  'error instanceof Error ? error.message',
  'diagnostics',
  'policySource',
  'permissionCode',
  'statusCode',
  'session.permissions',
  'session.roles',
  'role map',
  'function buildApiUrl',
  'function getApiBaseUrl',
  'fetch(buildApiUrl(',
].forEach((forbiddenToken) => {
  [auditPageSource, detailPageSource, hookSource, apiSource].forEach((source) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`Company onboarding demo checklist must not expose raw audit/RBAC/error tokens: ${forbiddenToken}`);
    }
  });
});

if (!apiSource.includes("return '暂无权限查看审核任务，请联系管理员';")) {
  throw new Error('Company onboarding safe audit error helper must keep safe 403 copy.');
}

if (!apiSource.includes("return '请重新登录';")) {
  throw new Error('Company onboarding safe audit error helper must keep safe 401 copy.');
}

if (!apiSource.includes("return '状态已变化';")) {
  throw new Error('Company onboarding safe audit error helper must keep safe 409 copy.');
}
