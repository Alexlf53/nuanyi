import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (path: string) => readFileSync(join(projectRoot, path), 'utf8');
const apiClientSource = read('src/features/platform-pages/shared/admin-api-client.ts');
const authClientSource = read('src/features/platform-pages/shared/admin-auth-client.ts');
const loginPageSource = read('src/app/login/page.tsx');
const materialPreviewSource = read('src/features/platform-pages/shared/admin-safe-material-preview.tsx');
const decisionSource = read('../../docs/decisions/ADR-002-admin-token-storage-mvp-boundary.md');
const sessionSources = [apiClientSource, authClientSource, loginPageSource, materialPreviewSource];

[
  'ADMIN_SESSION_STORAGE_KEY',
  'window.localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session))',
  'Authorization: `Bearer ${session.token}`',
  'getAdminSession()',
].forEach((requiredToken) => {
  if (!apiClientSource.includes(requiredToken)) {
    throw new Error(`Admin token seam must remain centralized: ${requiredToken}`);
  }
});

if (!materialPreviewSource.includes('const session = getAdminSession()') || !materialPreviewSource.includes('Authorization: `Bearer ${session.token}`')) {
  throw new Error('Material access must source Bearer credentials from the admin session seam.');
}

[
  /URLSearchParams[\s\S]{0,200}(?:token|access_token)/iu,
  /\.(?:set|get|append)\(\s*['"](?:token|access_token)['"]/u,
  /console\.(?:log|info|warn|error|debug)\b/u,
  /throw new \w*Error\([^)]*token/iu,
  /NEXT_PUBLIC_(?:ADMIN_)?(?:SESSION|TOKEN)/u,
  /DEMO_ADMIN_SESSION|adminAuthMockClient|ADMIN_AUTH_API_SOURCE/u,
].forEach((forbiddenPattern) => {
  if (sessionSources.some((source) => forbiddenPattern.test(source))) {
    throw new Error(`Admin token boundary must not expand unsafe storage or disclosure: ${forbiddenPattern}`);
  }
});

if (apiClientSource.includes('[ADMIN_SESSION_ACCOUNT_HEADER]: session.accountId') || apiClientSource.includes('[ADMIN_SESSION_ROLE_HEADER]: session.roleCode')) {
  throw new Error('Admin authorization must not use accountId or roleCode headers as its source of truth.');
}

[
  'localStorage + Bearer',
  'URL query/hash',
  'console',
  'mock',
  '同源 XSS',
  'BFF',
  'HttpOnly',
  'Secure',
  'SameSite',
  'CSRF',
  '到期刷新',
  '登出',
  '撤销',
].forEach((requiredToken) => {
  if (!decisionSource.includes(requiredToken)) {
    throw new Error(`Admin token decision must document: ${requiredToken}`);
  }
});

console.log('admin token storage boundary guard passed');
