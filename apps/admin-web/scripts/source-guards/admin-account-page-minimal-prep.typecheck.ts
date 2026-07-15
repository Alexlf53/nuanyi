import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const accountsPagePath = join(projectRoot, 'src/features/platform-pages/settings/accounts-page.tsx');
const accountClientPath = join(projectRoot, 'src/features/platform-pages/settings/admin-account-client.ts');
const accountsRoutePath = join(projectRoot, 'src/app/settings/accounts/page.tsx');
const adminShellPath = join(projectRoot, 'src/features/admin-shell.tsx');

[accountsPagePath, accountClientPath, accountsRoutePath, adminShellPath].forEach((filePath) => {
  if (!existsSync(filePath)) {
    throw new Error(`Missing required account page file: ${filePath}`);
  }
});

const accountsPageSource = readFileSync(accountsPagePath, 'utf8');
const accountClientSource = readFileSync(accountClientPath, 'utf8');
const accountsRouteSource = readFileSync(accountsRoutePath, 'utf8');
const adminShellSource = readFileSync(adminShellPath, 'utf8');

[
  ['account client endpoint', accountClientSource, '/api/v1/admin/settings/accounts'],
  ['account client session seam', accountClientSource, 'includeAdminSessionHeader: true'],
  ['account client request seam', accountClientSource, 'requestAdminJson'],
  ['account client account header', accountClientSource, 'ADMIN_SESSION_ACCOUNT_HEADER'],
  ['account client api dto', accountClientSource, 'roles: AdminAccountRoleDto[]'],
  ['accounts page client call', accountsPageSource, 'fetchAdminAccountList'],
  ['accounts page fail-closed copy', accountsPageSource, '真实 API'],
  ['accounts route shell boundary', accountsRouteSource, 'AdminShell'],
  ['accounts route page boundary', accountsRouteSource, 'AccountsPage'],
].forEach(([label, source, token]) => {
  if (!source.includes(token)) {
    throw new Error(`${label} missing token: ${token}`);
  }
});

[
  ['account client fallback', accountClientSource, /mock|demo|localStorage|sessionStorage|adminRouteMatrix/u],
  ['accounts page fallback', accountsPageSource, /mock|demo|localStorage|sessionStorage|accountsFixture/u],
  ['account client legacy role header', accountClientSource, /ADMIN_SESSION_ROLE_HEADER|getAdminSessionRoleCode|x-admin-session-role-code/u],
].forEach(([label, source, pattern]) => {
  if ((pattern as RegExp).test(source as string)) {
    throw new Error(`${label} must not exist: ${pattern}`);
  }
});

if (adminShellSource.includes("path: '/settings/accounts'")) {
  throw new Error('settings/accounts must not be exposed in admin shell navigation before full account contract lands.');
}
