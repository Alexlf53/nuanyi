import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const pageSource = readSource('src/pages/profile/address.vue');
const adapterSource = readSource('src/adapters/address-adapter.ts');

assert.match(pageSource, /import RuntimeState from ['"]@\/components\/RuntimeState\.vue['"]/, 'address page must render the shared RuntimeState component');
assert.match(pageSource, /const addressRuntimeCopy = ref<RuntimeStateCopy \| undefined>\(\{[\s\S]*state:\s*['"]loading['"][\s\S]*正在加载住址/, 'address page must expose a formal loading state during the first address read');
assert.match(pageSource, /onLoad\(\(\) => \{\s*void refreshAddressRuntime\(\);\s*\}\)/, 'address page must read address runtime on load through a dedicated refresh flow');
assert.match(pageSource, /const result = await readPrimaryAddressWithState\(\);[\s\S]*if \(!result\.data\) \{[\s\S]*addressRuntimeCopy\.value = result\.runtimeCopy/, 'address page must map read failures to the adapter-provided runtime error state');
assert.match(pageSource, /<RuntimeState v-if="addressRuntimeCopy" :copy="addressRuntimeCopy" @action="retryAddressRuntime" \/>/, 'address page must render retryable runtime state before the form');
assert.doesNotMatch(pageSource, /mock success|fake success|演示成功/, 'address page runtime state must not introduce mock success copy');

assert.match(adapterSource, /export async function readPrimaryAddressWithState\(\): Promise<LoadablePrimaryAddressViewModel>/, 'address adapter must expose a stateful read seam for the page runtime state');
assert.match(adapterSource, /source:\s*['"]api['"][\s\S]*syncPrimaryAddressFromApi\(\)/, 'address adapter must keep the real API read path as the primary source');
assert.match(adapterSource, /if \(shouldUseStoredAddress\(error\)\) \{[\s\S]*source:\s*['"]fallback['"][\s\S]*data:\s*loadPrimaryAddress\(\)/, 'address adapter fallback must stay a fallback read path instead of becoming the main path');
assert.match(adapterSource, /source:\s*['"]error['"][\s\S]*createAddressReadErrorRuntimeCopy/, 'address adapter must map non-fallback read failures to a formal retryable error state');
assert.doesNotMatch(adapterSource, /mock success|fake success|演示成功/, 'address adapter must not add mock success or fake fallback paths');

console.info('miniapp address runtime state verification passed');
