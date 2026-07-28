import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(projectRoot, path), 'utf8');

const runtimeMockSource = readSource('src/composables/useRuntimeMock.ts');
const jobPageSource = readSource('src/pages/jobs/index.vue');
const recordsPageSource = readSource('src/pages/records/index.vue');
const messagesPageSource = readSource('src/subpackages/messages/index.vue');

assert.match(runtimeMockSource, /const runtimeEnvironment = import\.meta\.env as RuntimeDebugEnvironment/, 'runtime debug controls must read build-time environment through an explicit type boundary');
assert.match(runtimeMockSource, /runtimeEnvironment\.DEV/, 'runtime debug controls must be limited to development builds');
assert.match(runtimeMockSource, /runtimeEnvironment\.VITE_MP_RUNTIME_DEBUG === ['"]true['"]/, 'runtime debug controls must require an explicit development build switch');
assert.match(runtimeMockSource, /runtimeMockVisible\.value = runtimeDebugEnabled && query\?\.runtimeMock === ['"]1['"]/, 'URL parameters may only assist an explicitly enabled development build');
assert.doesNotMatch(runtimeMockSource, /runtimeMockVisible\.value = query\?\.runtimeMock === ['"]1['"]/, 'production URL parameters must not enable runtime debug controls');

for (const [name, source] of [['jobs', jobPageSource], ['records', recordsPageSource], ['messages', messagesPageSource]]) {
  assert.match(source, /RuntimeState[\s\S]*runtimeCopy/, `${name} page must keep formal runtime state rendering`);
  assert.match(source, /RuntimeMockPanel[\s\S]*runtimeMockVisible/, `${name} page must keep the debug panel behind composable visibility`);
}

console.info('miniapp runtime debug production isolation verification passed');
