import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const pageSource = readSource('src/subpackages/profile/address.vue');
const typesSource = readSource('src/adapters/address-types.ts');
const apiSource = readSource('src/adapters/miniapp-preference-api.ts');

assert.doesNotMatch(pageSource, /v-model="form\.(longitude|latitude)"/, 'manual coordinate inputs must not be rendered in address management');
assert.match(typesSource, /summaryAddress: string;[\s\S]*longitude: string;[\s\S]*latitude: string;/, 'structured address keeps summary and optional coordinate fields');
assert.match(apiSource, /MiniappAddressContract \{[\s\S]*address: string;[\s\S]*longitude: string;[\s\S]*latitude: string;/, 'API contract remains address plus coordinates');
assert.doesNotMatch(`${pageSource}\n${apiSource}`, /chooseLocation|MapContext|openLocation|腾讯地图|高德地图|mock location|fake location/i, 'map picker preflight must not introduce a map SDK or fake location');

console.info('miniapp address map picker preflight verification passed');
