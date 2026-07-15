import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const loginPageSource = readFileSync(join(projectRoot, 'src/app/login/page.tsx'), 'utf8');

if (!loginPageSource.includes("const defaultAdminRedirect = '/dashboard'")) {
  throw new Error('Admin login must default to /dashboard after a successful login');
}

[
  "new URLSearchParams(window.location.search).get('redirect')",
  'router.push(getSafeRedirectTarget(redirect))',
  "value.startsWith('/') && !value.startsWith('//') ? value : defaultAdminRedirect",
].forEach((requiredToken) => {
  if (!loginPageSource.includes(requiredToken)) {
    throw new Error(`Admin login must preserve safe explicit redirects: ${requiredToken}`);
  }
});

console.log('admin login default workbench guard passed');
