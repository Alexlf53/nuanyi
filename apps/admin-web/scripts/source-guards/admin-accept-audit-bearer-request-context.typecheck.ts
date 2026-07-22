import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  transport: readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-api-client.ts'), 'utf8'),
  companyAdapter: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/company-onboarding-api.ts'), 'utf8'),
  companyPage: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/audit-page.tsx'), 'utf8'),
  jobAdapter: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/job-audit-client.ts'), 'utf8'),
  jobPage: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/job-audit-page.tsx'), 'utf8'),
  jobReadback: readFileSync(join(projectRoot, 'scripts/verify-job-audit-real-api-smoke.mjs'), 'utf8'),
} as const;

if (!sources.transport.includes("if (response.status === 401) {") || !sources.transport.includes("return '登录状态已失效，请重新登录';")) {
  throw new Error('Admin transport must map 401 to the formal re-login message');
}

[
  ['公司审核', sources.companyAdapter],
  ['职位审核', sources.jobAdapter],
].forEach(([name, source]) => {
  if (!(source as string).includes('requireAdminBearer: true')) {
    throw new Error(`${name} adapter must explicitly require the admin Bearer session`);
  }

  ['x-admin-session-account-id', 'ADMIN_SESSION_ACCOUNT_HEADER', 'getAdminSessionAccountId'].forEach((legacyToken) => {
    if ((source as string).includes(legacyToken)) {
      throw new Error(`${name} adapter must not use legacy account header identity: ${legacyToken}`);
    }
  });
});

[
  ['公司审核 adapter', sources.companyAdapter],
  ['职位审核 adapter', sources.jobAdapter],
].forEach(([name, source]) => {
  if (!(source as string).includes("error.status === 401") || !(source as string).includes("error.status === 403") || !(source as string).includes('return error.message')) {
    throw new Error(`${name} must distinguish 401, 403, and structured server errors`);
  }
});

[
  ['公司审核页面', sources.companyPage, 'getSafeCompanyOnboardingAuditErrorMessage(error'],
  ['职位审核页面', sources.jobPage, 'getSafeJobAuditErrorMessage(error'],
].forEach(([name, source, token]) => {
  if (!(source as string).includes(token as string)) {
    throw new Error(`${name} must render structured adapter errors without deriving access state`);
  }
});

if (!sources.jobReadback.includes('NUNYI_ADMIN_JOB_AUDIT_SMOKE_TOKEN')
  || !sources.jobReadback.includes('Authorization: `Bearer ${options.adminToken}`')
  || sources.jobReadback.includes('x-admin-session-account-id')) {
  throw new Error('Job audit real readback must use an explicit Bearer token and no legacy account header');
}

console.log('admin audit Bearer/request-context acceptance guard passed');
