import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const acceptanceRoot = join(process.cwd(), 'scripts/acceptance');
const sources = Object.fromEntries(
  readdirSync(acceptanceRoot)
    .filter((file) => /\.(?:mjs|ts)$/.test(file))
    .map((file) => [file, readFileSync(join(acceptanceRoot, file), 'utf8')]),
) as Record<string, string>;

const mergedSource = Object.values(sources).join('\n');
[
  /x-admin-session-role-code/u,
  /NEXT_PUBLIC_ADMIN_SESSION_ROLE_CODE/u,
  /ADMIN_[A-Z0-9_]*ROLE_CODE/u,
  /roleCode\s*:/u,
].forEach((pattern) => {
  if (pattern.test(mergedSource)) {
    throw new Error(`Acceptance scripts must not use legacy admin role identity: ${pattern}`);
  }
});

[
  ['admin-job-audit-pagination-readback.mjs', 'ADMIN_JOB_AUDIT_TOKEN'],
  ['lead-runtime-readback.mjs', 'ADMIN_LEAD_READBACK_TOKEN'],
  ['lead-action-e2e.mjs', 'ADMIN_LEAD_E2E_ADMIN_TOKEN'],
  ['rbac-role-permission-readback.mjs', 'ADMIN_RBAC_READBACK_TOKEN'],
].forEach(([file, requiredToken]) => {
  const source = sources[file];
  if (!source?.includes(requiredToken) || !source.includes('Authorization: `Bearer ${adminToken}`')) {
    throw new Error(`${file} must use its explicit Bearer token source.`);
  }
});

console.log('admin acceptance authentication truth guard passed');
