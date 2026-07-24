import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const adminApiClientSource = readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-api-client.ts'), 'utf8');
const dashboardApiSource = readFileSync(join(projectRoot, 'src/features/platform-pages/dashboard/dashboard-api.ts'), 'utf8');
const dashboardPageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/dashboard/dashboard-page.tsx'), 'utf8');

[
  "if (response.status === 401)",
  "return '登录状态已失效，请重新登录'",
  "typeof body.error === 'object'",
  "typeof body.error.message === 'string'",
  'return nestedErrorMessage',
].forEach((token) => {
  if (!adminApiClientSource.includes(token)) {
    throw new Error(`admin api client must keep nested/safe error parsing token: ${token}`);
  }
});

if (adminApiClientSource.includes('return body.message ?? body.error ??')) {
  throw new Error('admin api client must not stringify raw body.error objects back to the UI.');
}

if (
  !dashboardApiSource.includes("if (error.status === 401)") ||
  !dashboardApiSource.includes("return '登录状态已失效，请重新登录'")
) {
  throw new Error('dashboard summary error mapping must special-case 401 with the fixed login-expired copy.');
}

[
  'type="error"',
  'message={errorMessage}',
].forEach((token) => {
  if (!dashboardPageSource.includes(token)) {
    throw new Error(`dashboard page must keep explicit error rendering token: ${token}`);
  }
});

if (dashboardPageSource.includes('重新加载') || dashboardPageSource.includes('刷新')) {
  throw new Error('dashboard must rely on browser refresh instead of an in-page reload control.');
}

if (dashboardPageSource.includes('type="warning" showIcon message={errorMessage}')) {
  throw new Error('dashboard page must not render warning alerts for workbench read failures.');
}

console.log('admin workbench error truth guard passed');
