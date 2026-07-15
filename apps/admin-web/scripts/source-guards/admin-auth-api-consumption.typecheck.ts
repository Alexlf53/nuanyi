import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const authClientSource = readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-auth-client.ts'), 'utf8');
const apiClientSource = readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-api-client.ts'), 'utf8');
const loginPageSource = readFileSync(join(projectRoot, 'src/app/login/page.tsx'), 'utf8');

[
  "'/api/v1/admin/auth/login/password'",
  "'/api/v1/admin/auth/login/sms'",
  "'/api/v1/admin/auth/send-sms-code'",
  "'/api/v1/admin/auth/reset-password'",
  'roles',
  'permissions',
  'PlatformPermissionCode',
].forEach((requiredToken) => {
  if (!authClientSource.includes(requiredToken)) {
    throw new Error(`Admin auth client must consume the real auth API: ${requiredToken}`);
  }
});

[
  'saveAdminSession',
  'getAdminSession',
  "throw new Error('平台登录状态缺失，请先登录')",
].forEach((requiredToken) => {
  if (!apiClientSource.includes(requiredToken)) {
    throw new Error(`Admin API client must retain the login session seam: ${requiredToken}`);
  }
});

[
  'saveAdminSession(session)',
  "scene: 'login'",
  "scene: 'reset'",
].forEach((requiredToken) => {
  if (!loginPageSource.includes(requiredToken)) {
    throw new Error(`Admin login page must save API session and preserve SMS scene: ${requiredToken}`);
  }
});

[
  'ADMIN_AUTH_API_SOURCE',
  'adminAuthMockClient',
  '501',
  'DEMO_ADMIN_SESSION_ACCOUNT_ID',
  'NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID',
  'NEXT_PUBLIC_ADMIN_SESSION_ROLE_CODE',
  'roleCode',
  'getAdminSessionRoleCode',
  'x-admin-session-role-code',
  'ADMIN_SESSION_ROLE_HEADER',
].forEach((forbiddenToken) => {
  if (authClientSource.includes(forbiddenToken) || apiClientSource.includes(forbiddenToken)) {
    throw new Error(`Admin auth flow must not retain a mock session fallback: ${forbiddenToken}`);
  }
});

console.log('admin auth API consumption boundary passed');
