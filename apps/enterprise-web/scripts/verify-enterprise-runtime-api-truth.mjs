import { readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();

const deliveryApiClient = readFileSync(
  path.join(root, 'apps/enterprise-web/src/features/enterprise-pages/applications/delivery-api-client.ts'),
  'utf8',
);
const jobAdapter = readFileSync(
  path.join(root, 'apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts'),
  'utf8',
);
const jobsTypecheck = readFileSync(
  path.join(root, 'apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.typecheck.ts'),
  'utf8',
);

const violations = [];

if (!deliveryApiClient.includes("NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE === 'mock' ? 'mock' : 'api'")) {
  violations.push('delivery-api-client.ts 必须默认走 api，仅在显式 mock 时才切到 mock。');
}

for (const forbiddenToken of [
  "NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE === 'api' ? 'api' : 'mock'",
  'shouldFallbackToMockJobs(',
  'isLocalDevelopmentJobFallbackEnabled()',
]) {
  if (jobAdapter.includes(forbiddenToken)) {
    violations.push(`job-management-adapter.ts 不得保留运行时 mock fallback 令牌: ${forbiddenToken}`);
  }
}

for (const requiredToken of [
  'return listEnterpriseJobsFromApi(query, sessionContext);',
  'return getEnterpriseJobFromApi(jobId, sessionContext);',
  'return listMockEnterpriseJobs(query);',
  'return getMockEnterpriseJob(jobId);',
]) {
  if (!jobAdapter.includes(requiredToken)) {
    violations.push(`job-management-adapter.ts 必须保留真实 API 或显式 mock source 分支: ${requiredToken}`);
  }
}

for (const requiredToken of [
  'Enterprise jobs runtime must default to api source unless explicitly switched to mock.',
  'Enterprise deliveries runtime must default to api source unless explicitly switched to mock.',
]) {
  if (!jobsTypecheck.includes(requiredToken)) {
    violations.push(`jobs-management-board.typecheck.ts 缺少真源断言: ${requiredToken}`);
  }
}

if (violations.length > 0) {
  console.error('verify-enterprise-runtime-api-truth failed:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('verify-enterprise-runtime-api-truth passed');
