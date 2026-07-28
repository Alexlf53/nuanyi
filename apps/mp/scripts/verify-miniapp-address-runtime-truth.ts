import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const adapterSource = readSource('src/adapters/address-adapter.ts');
const cacheSource = readSource('src/adapters/address-cache.ts');
const sessionSource = readSource('src/adapters/address-session.ts');
const typesSource = readSource('src/adapters/address-types.ts');
const pageSource = readSource('src/subpackages/profile/address.vue');
const jobsSource = readSource('src/pages/jobs/job-view.ts');

assert.match(typesSource, /source: 'api'; data: AddressFormValue[\s\S]*source: 'empty'[\s\S]*source: 'error'; runtimeCopy: RuntimeStateCopy/, 'address read state must distinguish API data, no address, and read errors');
assert.doesNotMatch(adapterSource, /addressText|shouldUseStoredAddress|source: 'fallback'/, 'address adapter must not retain legacy text fallback or select cache usage from error copy');
assert.match(sessionSource, /export function readAddressSessionSubject\(\)/, 'address session boundary must be isolated from cache policy');
assert.match(cacheSource, /readStructuredAddressCache\(subject: string\)/, 'address cache must require an explicit session subject');
assert.match(cacheSource, /writeStructuredAddressCache\(subject: string, value: AddressFormValue\)/, 'address cache writes must require an explicit session subject');
assert.match(adapterSource, /function createMissingSessionRuntimeCopy\(\)[\s\S]*title: '登录状态已失效'[\s\S]*if \(!subject\) \{[\s\S]*source: 'error'[\s\S]*createMissingSessionRuntimeCopy\(\)/, 'missing session must return a formal error instead of an empty address');
assert.match(adapterSource, /if \(!response \|\| !response\.address\.trim\(\)\) \{[\s\S]*source: 'empty'/, 'API no-address response must be distinct from API failures');
assert.match(adapterSource, /cachedAddress\?\.summaryAddress\.trim\(\) === response\.address\.trim\(\)/, 'structured cache may only preserve fields when the API summary matches');
assert.match(adapterSource, /getNearbyJobDependencyState[\s\S]*readStructuredAddressCache\(subject\)/, 'nearby dependency must read only the current subject structured cache');
assert.match(pageSource, /所在地区[\s\S]*aria-label="选择省、市、区县"/, 'address page must expose the structured region picker');
assert.doesNotMatch(pageSource, /省、市、区县和详细地址共同组成汇总地址|汇总地址|经度|纬度/, 'address page must not expose summary or coordinate copy');
assert.match(jobsSource, /getNearbyJobDependencyState\(\)/, 'nearby jobs must continue to use the address dependency seam');

console.info('miniapp address runtime truth verification passed');
