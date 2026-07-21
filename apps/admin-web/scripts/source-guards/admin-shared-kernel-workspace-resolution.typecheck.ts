import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const tsconfigPath = join(projectRoot, 'tsconfig.json');
const sharedKernelSource = join(projectRoot, '../../packages/shared-kernel/src/index.ts');
const tsconfig = JSON.parse(readFileSync(tsconfigPath, 'utf8')) as {
  compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> };
};

if (tsconfig.compilerOptions?.baseUrl !== '.') {
  throw new Error('Admin tsconfig must resolve workspace paths from the admin app root.');
}

if (tsconfig.compilerOptions?.paths?.['@nuanyi/shared-kernel']?.[0] !== '../../packages/shared-kernel/src/index.ts') {
  throw new Error('Admin must resolve shared-kernel directly from the current worktree source.');
}

if (!existsSync(sharedKernelSource)) {
  throw new Error('Admin shared-kernel source must exist in the current worktree.');
}

console.log('admin shared-kernel workspace resolution guard passed');
