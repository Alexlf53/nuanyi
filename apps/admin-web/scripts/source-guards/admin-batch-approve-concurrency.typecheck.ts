import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const auditHookSource = readFileSync(join(projectRoot, 'src/features/platform-pages/audit/use-company-onboarding-audit.ts'), 'utf8');
const auditPageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/audit/audit-page.tsx'), 'utf8');

if (/Promise\.all\(\s*approvableCompanies\.map/u.test(auditHookSource)) {
  throw new Error('Batch company approvals must not start every request through Promise.all');
}

[
  'const BATCH_APPROVE_CONCURRENCY = 3',
  'Math.min(BATCH_APPROVE_CONCURRENCY, approvableCompanies.length)',
  "status: 'approved'",
  "status: 'failed'",
].forEach((requiredToken) => {
  if (!auditHookSource.includes(requiredToken)) {
    throw new Error(`Batch company approvals must retain bounded per-item results: ${requiredToken}`);
  }
});

[
  'const approvedCount = results.filter((result) => result.status === \'approved\').length',
  'const failedCompanies = results',
  'messageApi.warning',
].forEach((requiredToken) => {
  if (!auditPageSource.includes(requiredToken)) {
    throw new Error(`Batch approval page must show partial failure feedback: ${requiredToken}`);
  }
});

console.log('admin batch-approve concurrency guard passed');
