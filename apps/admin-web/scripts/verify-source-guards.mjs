import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const runAll = process.argv.includes('--all');

if (!runAll) {
  console.log('admin-web source guards skipped by default. Run `pnpm verify:source-guards:all` for historical posture guards.');
  process.exit(0);
}

const guardDir = join(process.cwd(), 'scripts/source-guards');
const guardFiles = readdirSync(guardDir)
  .filter((file) => file.endsWith('.typecheck.ts'))
  .sort();

if (guardFiles.length === 0) {
  throw new Error('No admin-web source guard files found in scripts/source-guards.');
}

for (const file of guardFiles) {
  const guardPath = join(guardDir, file);
  execFileSync('pnpm', ['--filter', '@nuanyi/admin-web', 'exec', 'tsx', guardPath], {
    stdio: 'inherit',
    cwd: process.cwd(),
  });
}

console.log(`admin-web source guards passed: ${guardFiles.length}`);
