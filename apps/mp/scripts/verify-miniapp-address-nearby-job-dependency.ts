import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __addressStorageTestSeams, getNearbyJobDependencyState } from '../src/adapters/address-adapter.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const adapterSource = readSource('src/adapters/address-adapter.ts');
const jobViewSource = readSource('src/pages/jobs/job-view.ts');
const storage = new Map<string, unknown>();
globalThis.uni = {
  getStorageSync(key: string) { return storage.get(key); },
  setStorageSync(key: string, value: unknown) { storage.set(key, value); },
  removeStorageSync(key: string) { storage.delete(key); }
} as typeof uni;

storage.set('nuanyi-miniapp-session', { userId: 'candidate-nearby', token: 'token' });
assert.match(adapterSource, /const address = readStructuredAddressCache\(subject\)[\s\S]*summaryAddress\.trim\(\)/, 'nearby dependency must require current-user structured cache');
assert.match(adapterSource, /hasValidNearbyCoordinates\(address\)/, 'nearby dependency must require both valid coordinates');
assert.match(jobViewSource, /请先去住址管理维护常用住址，再查看附近职位/, 'nearby entry must guide users without an address');
assert.match(jobViewSource, /当前住址缺少有效经纬度，附近职位暂不可用/, 'nearby entry must fail closed without coordinates');
assert.deepEqual(getNearbyJobDependencyState(), { state: 'missing-address' });
__addressStorageTestSeams.writeStructuredAddressCache('candidate-nearby', { province: '浙江省', city: '杭州市', district: '西湖区', detailAddress: '文三路 1 号', summaryAddress: '浙江省杭州市西湖区文三路 1 号', longitude: '', latitude: '' });
assert.deepEqual(getNearbyJobDependencyState(), { state: 'missing-coordinates' });
__addressStorageTestSeams.writeStructuredAddressCache('candidate-nearby', { province: '浙江省', city: '杭州市', district: '西湖区', detailAddress: '文三路 1 号', summaryAddress: '浙江省杭州市西湖区文三路 1 号', longitude: '120.1551', latitude: '30.2741' });
assert.deepEqual(getNearbyJobDependencyState(), { state: 'ready' });

console.info('miniapp address nearby job dependency verification passed');
