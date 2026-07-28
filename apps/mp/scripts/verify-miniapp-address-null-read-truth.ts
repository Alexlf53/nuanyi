import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __miniappAddressContractTestSeams } from '../src/adapters/miniapp-preference-api.ts';
import { __addressStorageTestSeams, readPrimaryAddressWithState } from '../src/adapters/address-adapter.ts';

const storage = new Map<string, unknown>();
globalThis.uni = {
  getStorageSync(key: string) { return storage.get(key); },
  setStorageSync(key: string, value: unknown) { storage.set(key, value); },
  removeStorageSync(key: string) { storage.delete(key); }
} as typeof uni;

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const apiSource = readSource('src/adapters/miniapp-preference-api.ts');
const adapterSource = readSource('src/adapters/address-adapter.ts');
const pageSource = readSource('src/subpackages/profile/address.vue');

assert.match(apiSource, /MiniappApiEnvelope<MiniappAddressDto \| null> \| MiniappAddressDto \| null/, 'address read must accept the formal null response');
assert.match(apiSource, /const address = unwrap\(response, '住址加载失败'\);[\s\S]*address === null \? undefined : normalizeMiniappAddressContract\(address\)/, 'null must be handled before normalization');
assert.match(adapterSource, /if \(!response \|\| !response\.address\.trim\(\)\)/, 'address adapter must treat null read as empty without dereferencing');
assert.match(pageSource, /result\.source === 'empty'[\s\S]*addressRuntimeCopy\.value = undefined/, 'address page must expose a real no-address empty form');
assert.doesNotMatch(adapterSource, /0,0|fallback|mock success|fake success/, 'null read must not introduce fake coordinates or fallback success');

assert.equal(__miniappAddressContractTestSeams.normalizeMiniappAddressContract({ address: '浙江省杭州市西湖区文三路 1 号', longitude: '120.1551', latitude: '30.2741' }).longitude, '120.1551');

const originalFetch = __addressStorageTestSeams.addressApiSeam.fetch;
const subject = 'candidate-null-read';
__addressStorageTestSeams.addressApiSeam.fetch = async () => undefined;
assert.deepEqual(await readPrimaryAddressWithState(), { source: 'error', runtimeCopy: { state: 'error', title: '登录状态已失效', description: '请重新登录后再读取或保存住址。', actionText: '重试' } }, 'missing session remains an explicit error');
storage.set(__addressStorageTestSeams.getAddressStorageKey(subject), { province: '浙江省', city: '杭州市', district: '西湖区', detailAddress: '旧地址', summaryAddress: '浙江省杭州市西湖区旧地址', longitude: '120.1', latitude: '30.2' });
storage.set('nuanyi-miniapp-session', { userId: subject, token: 'token-null-read' });
assert.deepEqual(await readPrimaryAddressWithState(), { source: 'empty' }, 'null API response must become empty, not cached success');
assert.deepEqual(__addressStorageTestSeams.readStructuredAddressCache(subject), { province: '浙江省', city: '杭州市', district: '西湖区', detailAddress: '旧地址', summaryAddress: '浙江省杭州市西湖区旧地址', longitude: '120.1', latitude: '30.2' }, 'null read must not overwrite cache with fake coordinates');
__addressStorageTestSeams.addressApiSeam.fetch = originalFetch;

console.info('miniapp address null read truth verification passed');
