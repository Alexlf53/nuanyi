import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const runner = readFileSync(join(process.cwd(), 'scripts/verify-source-guards.mjs'), 'utf8');

[
  'admin-config-runtime-truth.typecheck.ts',
  'admin-risk-runtime-consumption.typecheck.ts',
  'admin-account-management-readback.typecheck.ts',
  'admin-account-pagination-runtime.typecheck.ts',
  'admin-acceptance-auth-truth.typecheck.ts',
  'admin-session-trust-boundary.typecheck.ts',
  'admin-action-permission-fail-closed.typecheck.ts',
].forEach((guard) => {
  if (!runner.includes(guard)) {
    throw new Error(`Default source guard coverage must include ${guard}`);
  }
});

if (runner.includes('source guards skipped by default')) {
  throw new Error('Default source guard command must not skip critical stop-line coverage.');
}

if (!runner.includes('const tsxExecutable') || !runner.includes("'node_modules', '.bin'")) {
  throw new Error('Source guard runner must use the installed root tsx executable.');
}

if (runner.includes("execFileSync('pnpm'")) {
  throw new Error('Source guard runner must not invoke pnpm exec and trigger implicit dependency installation.');
}

console.log('admin default verification coverage guard passed');
