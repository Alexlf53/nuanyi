import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  shell: readFileSync(join(projectRoot, 'src/features/admin-shell.tsx'), 'utf8'),
  route: readFileSync(join(projectRoot, 'src/app/members/disability/page.tsx'), 'utf8'),
  rootRoute: readFileSync(join(projectRoot, 'src/app/members/page.tsx'), 'utf8'),
  page: readFileSync(join(projectRoot, 'src/features/platform-pages/members/disabled-members-page.tsx'), 'utf8'),
  client: readFileSync(join(projectRoot, 'src/features/platform-pages/members/admin-disabled-member-client.ts'), 'utf8'),
  visibility: readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-rbac-visibility.tsx'), 'utf8'),
} as const;

[
  "group('members', '会员管理'",
  "path: '/members/disability'",
  "menu: { section: 'members', label: '残疾人会员' }",
].forEach((requiredToken) => {
  if (!sources.shell.includes(requiredToken)) {
    throw new Error(`disabled member shell token missing: ${requiredToken}`);
  }
});

[
  'DisabledMembersPage',
  'fetchDisabledMembers',
  'fetchDisabledMemberTierOptions',
  'updateDisabledMemberTier',
  'fetchDisabledMemberTierChangeLogs',
].forEach((requiredToken) => {
  if (!sources.page.includes(requiredToken)) {
    throw new Error(`disabled member runtime token missing: ${requiredToken}`);
  }
});

[
  '/api/v1/admin/disabled-members',
  '/api/v1/admin/member-tiers',
  '/tier-change-logs',
  'ADMIN_SESSION_ACCOUNT_HEADER',
].forEach((requiredToken) => {
  if (!sources.client.includes(requiredToken)) {
    throw new Error(`disabled member client token missing: ${requiredToken}`);
  }
});

if (!sources.visibility.includes("'member-disability': PlatformPermissionCode.AccountWrite")) {
  throw new Error('disabled member page must stay on AccountWrite gate');
}

if (!sources.route.includes('AdminShell') || !sources.route.includes('DisabledMembersPage')) {
  throw new Error('disabled member route must render AdminShell + DisabledMembersPage');
}

if (!sources.rootRoute.includes("redirect('/members/company')")) {
  throw new Error('members root route must redirect to company member shell');
}

if (
  sources.page.includes("value: 'vip'")
  || sources.page.includes("value: 'svip'")
  || sources.page.includes("value: 'normal'")
  || sources.page.includes('mock 成功')
) {
  throw new Error('disabled member page must not hardcode tier options or mock success');
}

console.log('admin disabled member page runtime guard passed');
