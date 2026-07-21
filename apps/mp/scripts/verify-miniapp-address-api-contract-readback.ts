import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMiniappAddressPayload, normalizeMiniappAddressContract } from '../src/adapters/miniapp-preference-api.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const apiSource = readSource('src/adapters/miniapp-preference-api.ts');
const adapterSource = readSource('src/adapters/address-adapter.ts');

assert.match(apiSource, /MINIAPP_PROFILE_ADDRESS_PATH = '\/api\/v1\/miniapp\/profile\/address'/, 'address API path must remain stable');
assert.match(apiSource, /export interface MiniappAddressContract \{[\s\S]*address: string;[\s\S]*longitude: string;[\s\S]*latitude: string;/, 'address API boundary must normalize coordinates to strings');
assert.match(adapterSource, /const payload: MiniappAddressContract = \{ address: value\.summaryAddress, longitude: value\.longitude, latitude: value\.latitude \}/, 'structured form must save through the existing API payload');
assert.match(adapterSource, /await addressApiSeam\.save\(payload\);[\s\S]*readAddressFromApi\(subject\)/, 'address save must reread the API after a successful write');
assert.doesNotMatch(adapterSource, /addressText|source: 'fallback'|shouldUseStoredAddress/, 'address API adapter must not retain legacy local success paths');
assert.deepEqual(normalizeMiniappAddressContract({ address: '浙江省杭州市西湖区文三路 1 号', longitude: 120.1551, latitude: '30.2741' }), { address: '浙江省杭州市西湖区文三路 1 号', longitude: '120.1551', latitude: '30.2741' });
assert.deepEqual(createMiniappAddressPayload({ address: '浙江省杭州市西湖区文三路 1 号', longitude: '', latitude: '30.2741' }), { address: '浙江省杭州市西湖区文三路 1 号', longitude: undefined, latitude: '30.2741' });

console.info('miniapp address api contract readback verification passed');
