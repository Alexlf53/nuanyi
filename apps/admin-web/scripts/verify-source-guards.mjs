import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const runAll = process.argv.includes('--all');
const DEFAULT_GUARD_FILES = [
  'admin-config-runtime-truth.typecheck.ts',
  'admin-risk-runtime-consumption.typecheck.ts',
  'admin-account-management-readback.typecheck.ts',
  'admin-account-pagination-runtime.typecheck.ts',
  'admin-acceptance-auth-truth.typecheck.ts',
  'admin-session-trust-boundary.typecheck.ts',
  'admin-action-permission-fail-closed.typecheck.ts',
  'admin-job-audit-tab-counts-truth.typecheck.ts',
];

const guardDir = join(process.cwd(), 'scripts/source-guards');
const tsxExecutable = process.env.NUNYI_TSX_EXECUTABLE?.trim()
  || join(process.cwd(), '..', '..', 'node_modules', '.bin', process.platform === 'win32' ? 'tsx.cmd' : 'tsx');
const allGuardFiles = readdirSync(guardDir)
  .filter((file) => file.endsWith('.typecheck.ts'))
  .sort();

if (allGuardFiles.length === 0) {
  throw new Error('No admin-web source guard files found in scripts/source-guards.');
}

if (!existsSync(tsxExecutable)) {
  throw new Error(`Root tsx executable is missing: ${tsxExecutable}. Run pnpm install before source guard verification.`);
}

const guardFiles = runAll ? allGuardFiles : DEFAULT_GUARD_FILES;
for (const guard of DEFAULT_GUARD_FILES) {
  if (!allGuardFiles.includes(guard)) {
    throw new Error(`Default admin-web source guard is missing: ${guard}`);
  }
}

for (const file of guardFiles) {
  const guardPath = join(guardDir, file);
  execFileSync(tsxExecutable, [guardPath], {
    stdio: 'inherit',
    cwd: process.cwd(),
  });
}

console.log(`admin-web ${runAll ? 'full' : 'default'} source guards passed: ${guardFiles.length}`);
