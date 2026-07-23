import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const transport = readFileSync(join(root, 'src/features/platform-pages/shared/admin-api-client.ts'), 'utf8');
const login = readFileSync(join(root, 'src/app/login/page.tsx'), 'utf8');
const shell = readFileSync(join(root, 'src/features/admin-shell.tsx'), 'utf8');

for (const token of [
  'if (response.status === 401)',
  'clearAdminSession()',
  'hasRedirectedForExpiredSession',
  "window.location.assign(`/login?reason=session-expired",
  'Authorization: `Bearer ${session.token}`',
]) {
  if (!transport.includes(token)) {
    throw new Error(`Admin transport 401 recovery boundary missing: ${token}`);
  }
}

for (const token of ["get('reason') === 'session-expired'", '登录状态已失效，请重新登录']) {
  if (!login.includes(token)) {
    throw new Error(`Login page must preserve the safe expired-session message: ${token}`);
  }
}

for (const token of ['clearAdminSession()', "router.replace('/login')"]) {
  if (!shell.includes(token)) {
    throw new Error(`Admin shell logout must use the shared session boundary: ${token}`);
  }
}

if (transport.includes('response.status === 403) {\n      redirectToAdminLoginAfter401')
  || transport.includes('response.status >= 500) {\n      redirectToAdminLoginAfter401')) {
  throw new Error('403/5xx must not trigger admin session recovery');
}

console.log('admin auth session 401 recovery source guard passed');
