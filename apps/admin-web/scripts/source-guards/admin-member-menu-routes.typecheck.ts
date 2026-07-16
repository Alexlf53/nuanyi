import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const sourceFiles = {
  shell: 'src/features/admin-shell.tsx',
  memberShellPage: 'src/features/platform-pages/members/member-shell-page.tsx',
  companyRoute: 'src/app/members/company/page.tsx',
  disabilityRoute: 'src/app/members/disability/page.tsx',
  membersRootRoute: 'src/app/members/page.tsx',
  visibility: 'src/features/platform-pages/shared/admin-rbac-visibility.tsx',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

[
  "group('members', '会员管理'",
  "path: '/members'",
  "path: '/members/company'",
  "path: '/members/disability'",
  "menu: { section: 'members', label: '公司会员' }",
  "menu: { section: 'members', label: '残疾人会员' }",
].forEach((requiredToken) => {
  if (!sources.shell.includes(requiredToken)) {
    throw new Error(`Admin shell must keep member menu wiring token: ${requiredToken}`);
  }
});

[
  "'member-company': PlatformPermissionCode.AccountWrite",
  "'member-disability': PlatformPermissionCode.AccountWrite",
].forEach((requiredToken) => {
  if (!sources.visibility.includes(requiredToken)) {
    throw new Error(`Member routes must stay on the shared AccountWrite permission seam: ${requiredToken}`);
  }
});

[
  ['company route', sources.companyRoute],
  ['disability route', sources.disabilityRoute],
].forEach(([label, source]) => {
  if (!source.includes('AdminShell') || !source.includes('MemberShellPage')) {
    throw new Error(`${label} must stay wrapped by AdminShell and the shared member shell page.`);
  }
});

if (!sources.membersRootRoute.includes("redirect('/members/company')")) {
  throw new Error('Members root route must redirect to the company member shell.');
}

[
  '等待 API 契约/数据接入',
  '不使用本地 mock 会员列表、等级配置或变更记录',
  '会员管理页面先对齐平台菜单和路由',
].forEach((requiredCopy) => {
  if (!sources.memberShellPage.includes(requiredCopy)) {
    throw new Error(`Member shell page copy drifted: ${requiredCopy}`);
  }
});

[
  'requestAdminJson',
  'fetch(',
  'mockLeadPoolApi',
  '会员列表样例',
  '黄金会员',
  '钻石会员',
  'svip',
].forEach((forbiddenToken) => {
  if (sources.memberShellPage.includes(forbiddenToken)) {
    throw new Error(`Member shell page must not fake member runtime data: ${forbiddenToken}`);
  }
});
