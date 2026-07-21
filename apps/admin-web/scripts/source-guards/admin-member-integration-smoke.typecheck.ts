import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const guards = [
  'scripts/source-guards/admin-company-member-page-runtime.typecheck.ts',
  'scripts/source-guards/admin-disabled-member-page-runtime.typecheck.ts',
  'scripts/source-guards/admin-member-pagination-effect.typecheck.ts',
] as const;

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

for (const guard of guards) {
  execFileSync(
    'node',
    ['--experimental-strip-types', guard],
    {
      cwd: projectRoot,
      stdio: 'inherit',
    },
  );
}

console.log('admin member integration smoke passed');
