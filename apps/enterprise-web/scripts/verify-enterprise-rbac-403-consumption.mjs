import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const apiErrorSource = readFileSync(join(projectRoot, 'src/features/enterprise-session/enterprise-api-error.ts'), 'utf8');
const protectedPageSource = readFileSync(join(projectRoot, 'src/features/enterprise-shell/protected-page.tsx'), 'utf8');
const noPermissionSource = readFileSync(join(projectRoot, 'src/features/enterprise-shell/no-permission-panel.tsx'), 'utf8');
const recoveryActionsSource = readFileSync(join(projectRoot, 'src/features/enterprise-shell/access-recovery-actions.tsx'), 'utf8');

[
  'EnterpriseApiError',
  'resolveEnterpriseApiError',
  'AUTH_',
  "'login'",
  "'permission'",
].forEach((requiredToken) => {
  if (!apiErrorSource.includes(requiredToken)) {
    throw new Error(`Enterprise API error boundary must retain ${requiredToken}`);
  }
});

[
  'enterprise-rbac-client.ts',
  'jobs/job-api-client.ts',
  'company/company-onboarding-api-adapter.ts',
].forEach((path) => {
  const source = readFileSync(join(projectRoot, 'src/features/enterprise-pages', path), 'utf8');
  if (!source.includes('resolveEnterpriseApiError')) {
    throw new Error(`${path} must consume the shared enterprise API error boundary`);
  }
});

if (!protectedPageSource.includes('NoPermissionPanel')) {
  throw new Error('Protected enterprise pages must render a safe permission recovery panel.');
}

['重新登录', '返回工作台'].forEach((requiredToken) => {
  if (!recoveryActionsSource.includes(requiredToken)) {
    throw new Error(`Permission panel must expose ${requiredToken} recovery action.`);
  }
});

if (!noPermissionSource.includes('EnterpriseAccessRecoveryActions')) {
  throw new Error('Permission panel must reuse the access recovery actions.');
}

console.log('enterprise rbac 401/403 consumption boundary passed');
