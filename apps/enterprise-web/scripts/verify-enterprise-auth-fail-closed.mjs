import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const transportPath = join(root, 'src/features/enterprise-session/enterprise-api-transport.ts');
const sessionPath = join(root, 'src/features/enterprise-session/enterprise-session.ts');
const protectedPagePath = join(root, 'src/features/enterprise-shell/protected-page.tsx');

const transport = readFileSync(transportPath, 'utf8');
const session = readFileSync(sessionPath, 'utf8');
const protectedPage = readFileSync(protectedPagePath, 'utf8');

for (const requiredToken of [
  'export function getEnterpriseAuthSession(',
  'throw new Error(\'企业登录状态缺失，请先登录\')',
  '!isEnterprisePermissionCodeList(parsed.permissions)',
  'roles: resolveEnterpriseRoles(parsed.roles)',
  'export function toEnterpriseSession(session: EnterpriseAuthSession): EnterpriseSession',
]) {
  assert.ok(session.includes(requiredToken), `enterprise-session.ts must keep fail-closed token: ${requiredToken}`);
}

for (const forbiddenToken of [
  'x-enterprise-session-company-id',
  'x-enterprise-session-account-id',
  'x-enterprise-session-company-name',
  'x-enterprise-session-company-auth-status',
  'x-enterprise-session-role-code',
]) {
  assert.ok(!transport.includes(forbiddenToken), `enterprise-api-transport.ts must not fallback to legacy seam header ${forbiddenToken}`);
}

for (const requiredToken of [
  "const token = sessionContext?.token ?? readEnterpriseBrowserToken();",
  "...getEnterpriseBearerHeaders({ token })",
  'return headers;',
]) {
  assert.ok(transport.includes(requiredToken), `enterprise-api-transport.ts must keep bearer-only transport token: ${requiredToken}`);
}

for (const requiredToken of [
  'toEnterpriseSession(getEnterpriseAuthSession(cookieStore.get(\'nuanyi_enterprise_session\')?.value))',
  'title="请先登录企业端"',
]) {
  assert.ok(protectedPage.includes(requiredToken), `protected-page.tsx must keep protected session rejection token: ${requiredToken}`);
}

console.log('enterprise auth fail-closed source guard passed');
