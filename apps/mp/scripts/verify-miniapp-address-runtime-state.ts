import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const pageSource = readSource('src/pages/profile/address.vue');
const adapterSource = readSource('src/adapters/address-adapter.ts');

assert.match(pageSource, /const result = await readPrimaryAddressWithState\(\);[\s\S]*result\.source === 'error'[\s\S]*result\.source === 'empty'/, 'address page must distinguish API error from no-address state');
assert.match(pageSource, /暂未保存住址，请填写省、市、区县和详细地址后保存/, 'no-address state must guide the user to fill the structured form');
assert.match(adapterSource, /source: 'error',[\s\S]*createMissingSessionRuntimeCopy\(\)/, 'missing session must use a formal runtime error');
assert.match(adapterSource, /if \(!response \|\| !response\.address\.trim\(\)\) \{[\s\S]*return undefined;[\s\S]*source: 'empty'/, 'API no-address response must not become an API failure');
assert.doesNotMatch(adapterSource, /source: 'fallback'|shouldUseStoredAddress/, 'runtime state must not choose cache behavior from error messages');

console.info('miniapp address runtime state verification passed');
