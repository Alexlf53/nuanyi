import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const adminSrcRoot = join(process.cwd(), 'src');
const auditPageSource = readFileSync(join(adminSrcRoot, 'features/platform-pages/audit/audit-page.tsx'), 'utf8');
const detailPageSource = readFileSync(join(adminSrcRoot, 'features/platform-pages/audit/company-detail-page.tsx'), 'utf8');
const hookSource = readFileSync(join(adminSrcRoot, 'features/platform-pages/audit/use-company-onboarding-audit.ts'), 'utf8');
const apiSource = readFileSync(join(adminSrcRoot, 'features/platform-pages/audit/company-onboarding-api.ts'), 'utf8');
const modelSource = readFileSync(join(adminSrcRoot, 'features/platform-pages/audit/audit.model.tsx'), 'utf8');
const logDrawerSource = readFileSync(join(adminSrcRoot, 'features/platform-pages/audit/company-audit-log-drawer.tsx'), 'utf8');

[
  ['company audit list page safe review failure', auditPageSource, 'messageApi.error(getReviewErrorMessage(error))'],
  ['company audit list page safe list failure', auditPageSource, 'messageApi.error(errorMessage)'],
  ['company audit batch approve confirm', auditPageSource, "title: '确认批量通过公司入驻审核？'"],
  ['company audit batch approve success copy', auditPageSource, 'messageApi.success(`已批量通过 ${approvedCount} 家公司`)'],
  ['company audit detail page safe review failure', detailPageSource, 'messageApi.error(getReviewErrorMessage(error))'],
  ['company audit detail page safe detail failure', detailPageSource, 'messageApi.error(nextErrorMessage)'],
  ['company audit detail page approve confirm', detailPageSource, "title: '确认通过公司入驻审核？'"],
  ['company audit detail page approve success redirect', detailPageSource, "router.push('/audit/company-onboarding')"],
  ['company audit detail page reject success redirect', detailPageSource, "router.push('/audit/company-onboarding')"],
  ['company audit list error empty state copy', auditPageSource, '<Text type="secondary">审核任务加载失败，可重新拉取后再看公司审核主链路。</Text>'],
  ['company audit empty state copy', auditPageSource, '当前筛选下暂无公司入驻审核任务，可调整关键词或日期后重试。'],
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
