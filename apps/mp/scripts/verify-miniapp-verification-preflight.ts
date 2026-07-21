import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readProjectFile(path: string): string {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const readmePath = join(projectRoot, 'README.md');
assert.equal(existsSync(readmePath), true, 'miniapp verification README must exist');

const readme = readProjectFile('README.md');
const packageJson = JSON.parse(readProjectFile('package.json')) as { scripts: Record<string, string> };
const jobRuntime = readProjectFile('scripts/verify-miniapp-job-real-api-preview-smoke.ts');
const authRuntime = readProjectFile('scripts/verify-miniapp-auth-api-consumption-runtime.ts');
const applicationRuntime = readProjectFile('scripts/verify-miniapp-application-runtime-e2e.ts');
const disabilityRuntime = readProjectFile('scripts/verify-miniapp-disability-certification-runtime.ts');
const weixinPreview = readProjectFile('scripts/verify-miniapp-weixin-preview-config.mjs');

for (const text of ['源码 guard', '环境未准备', '127.0.0.1:3001', 'DATABASE_URL', 'build:mp-weixin', '微信开发者工具']) {
  assert.match(readme, new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `README must document ${text}`);
}

for (const [script, path] of Object.entries({
  'verify:preflight': 'verify-miniapp-verification-preflight.ts',
  'verify:runtime:job-preview': 'verify-miniapp-job-real-api-preview-smoke.ts',
  'verify:runtime:auth': 'verify-miniapp-auth-api-consumption-runtime.ts',
  'verify:runtime:application': 'verify-miniapp-application-runtime-e2e.ts',
  'verify:runtime:disability': 'verify-miniapp-disability-certification-runtime.ts',
  'verify:weixin-preview': 'verify-miniapp-weixin-preview-config.mjs',
})) {
  assert.match(packageJson.scripts[script] ?? '', new RegExp(path.replace('.', '\\.')), `package script ${script} must target ${path}`);
}

for (const source of [jobRuntime, disabilityRuntime]) {
  assert.match(source, /requireRunningApi/, 'external API runtime smoke must explicitly preflight health');
}
assert.match(authRuntime, /requireAvailableLocalPort/, 'auth runtime smoke must explicitly require an available local port');
assert.match(applicationRuntime, /requireDatabaseUrl/, 'application runtime e2e must explicitly require DATABASE_URL');
assert.match(weixinPreview, /验证环境未准备/, 'Weixin preview check must distinguish missing build artifacts from source assertions');

console.info('miniapp verification preflight source guard passed');
