import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  route: readFileSync(join(projectRoot, 'src/app/members/company/page.tsx'), 'utf8'),
  page: readFileSync(join(projectRoot, 'src/features/platform-pages/members/company-members-page.tsx'), 'utf8'),
  client: readFileSync(join(projectRoot, 'src/features/platform-pages/members/admin-company-member-client.ts'), 'utf8'),
  visibility: readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-rbac-visibility.tsx'), 'utf8'),
} as const;

[
  'CompanyMembersPage',
  'fetchCompanyMembers',
  'fetchCompanyMemberTierOptions',
  'updateCompanyMemberTier',
  'fetchCompanyMemberTierChangeLogs',
].forEach((requiredToken) => {
  if (!sources.page.includes(requiredToken)) {
    throw new Error(`Company member page must keep runtime token: ${requiredToken}`);
  }
});

[
  '/api/v1/admin/company-members',
  '/api/v1/admin/member-tiers',
  '/tier-change-logs',
  'ADMIN_SESSION_ACCOUNT_HEADER',
  'getAdminSessionAccountId',
].forEach((requiredToken) => {
  if (!sources.client.includes(requiredToken)) {
    throw new Error(`Company member client must consume real admin api token: ${requiredToken}`);
  }
});

[
  'MemberShellPage',
  'companyMemberTierOptions =',
  'mock 成功',
  '当前页面直接消费企业会员真实 API',
].forEach((forbiddenToken) => {
  if (sources.route.includes(forbiddenToken) || sources.page.includes(forbiddenToken)) {
    throw new Error(`Company member runtime must not fall back to shell/mock token: ${forbiddenToken}`);
  }
});

[
  "'member-company': PlatformPermissionCode.AccountWrite",
].forEach((requiredToken) => {
  if (!sources.visibility.includes(requiredToken)) {
    throw new Error(`Company member page must stay on current MVP permission seam: ${requiredToken}`);
  }
});

if (sources.page.includes("value: 'gold'") || sources.page.includes("value: 'diamond'") || sources.page.includes("value: 'normal'")) {
  throw new Error('Company member page must not hardcode tier select options inside the page.');
}

console.log('admin company member page runtime guard passed');
