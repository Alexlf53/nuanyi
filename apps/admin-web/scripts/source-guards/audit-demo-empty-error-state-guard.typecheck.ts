import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const adminSrcRoot = join(process.cwd(), 'src');
const companyAuditPageSource = readFileSync(
  join(adminSrcRoot, 'features/platform-pages/audit/audit-page.tsx'),
  'utf8',
);
const companyAuditApiSource = readFileSync(
  join(adminSrcRoot, 'features/platform-pages/audit/company-onboarding-api.ts'),
  'utf8',
);
const jobAuditPageSource = readFileSync(
  join(adminSrcRoot, 'features/platform-pages/audit/job-audit-page.tsx'),
  'utf8',
);
const sharedAdminClientSource = readFileSync(
  join(adminSrcRoot, 'features/platform-pages/shared/admin-api-client.ts'),
  'utf8',
);
const nextConfigSource = readFileSync(join(process.cwd(), 'next.config.ts'), 'utf8');

[
  ['company audit error state copy', companyAuditPageSource, '<Text type="secondary">审核任务加载失败，可重新拉取后再看公司审核主链路。</Text>'],
  ['company audit empty state copy', companyAuditPageSource, '当前筛选下暂无公司入驻审核任务，可调整关键词或日期后重试。'],
  ['company audit retry action', companyAuditPageSource, '重新拉取'],
  ['company audit single approve confirm', companyAuditPageSource, "title: '确认通过公司入驻审核？'"],
  ['company audit batch approve confirm', companyAuditPageSource, "title: '确认批量通过公司入驻审核？'"],
  ['job audit error state copy', jobAuditPageSource, '<Text type="secondary">{listErrorMessage}</Text>'],
  ['job audit empty state copy', jobAuditPageSource, '暂无职位发布审核任务'],
  ['job audit retry action', jobAuditPageSource, '重新拉取'],
  ['job audit approve confirm', jobAuditPageSource, "title: '确认通过职位发布审核？'"],
  ['company audit shared admin request', companyAuditApiSource, 'requestAdminJson<T>('],
  ['company audit safe error toast', companyAuditPageSource, 'messageApi.error(errorMessage)'],
  ['job audit safe error toast', jobAuditPageSource, 'messageApi.error(errorMessage)'],
  ['job audit safe detail failure toast', jobAuditPageSource, 'messageApi.error(getListErrorMessage(error))'],
  ['job audit safe log failure toast', jobAuditPageSource, 'messageApi.error(getLogErrorMessage(error))'],
  ['shared admin client relative base helper', sharedAdminClientSource, 'buildAdminApiUrl'],
  ['next same-origin proxy rewrite', nextConfigSource, "source: '/api/:path*'"],
  ['next proxy env target', nextConfigSource, 'const adminApiProxyTarget ='],
  ['next proxy destination', nextConfigSource, "destination: `${adminApiProxyTarget}/api/:path*`"],
].forEach(([label, source, requiredToken]) => {
  if (!(source as string).includes(requiredToken as string)) {
    throw new Error(`Audit demo empty/error guard missing token: ${label} -> ${requiredToken}`);
  }
});

[
  '职位审核接口未返回可展示任务',
  'fetch(buildApiUrl(',
  'function buildApiUrl',
  'function getApiBaseUrl',
  'http://127.0.0.1:3001/api/v1/admin',
].forEach((forbiddenToken) => {
  [companyAuditApiSource, jobAuditPageSource].forEach((source) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`Audit demo empty/error guard must not keep misleading empty/error or direct 3001 browser fetch token: ${forbiddenToken}`);
    }
  });
});
