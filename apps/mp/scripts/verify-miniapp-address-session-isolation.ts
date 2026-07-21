import assert from 'node:assert/strict';
import { __addressStorageTestSeams, readPrimaryAddressWithState } from '../src/adapters/address-adapter.ts';

const storage = new Map<string, unknown>();
globalThis.uni = {
  getStorageSync(key: string) { return storage.get(key); },
  setStorageSync(key: string, value: unknown) { storage.set(key, value); },
  removeStorageSync(key: string) { storage.delete(key); }
} as typeof uni;

const candidateA = 'candidate-a';
const candidateB = 'candidate-b';
const addressA = { province: '浙江省', city: '杭州市', district: '西湖区', detailAddress: '文三路 1 号', summaryAddress: '浙江省杭州市西湖区文三路 1 号', longitude: '120.1', latitude: '30.2' };
const addressB = { province: '上海市', city: '上海市', district: '徐汇区', detailAddress: '漕溪路 1 号', summaryAddress: '上海市上海市徐汇区漕溪路 1 号', longitude: '121.3', latitude: '31.4' };

assert.equal(__addressStorageTestSeams.getAddressStorageKey(candidateA), 'ny-miniapp-primary-address:candidate-a');
__addressStorageTestSeams.writeStructuredAddressCache(candidateA, addressA);
assert.equal(__addressStorageTestSeams.readStructuredAddressCache(candidateB), undefined, 'candidate B must not read A cache');
__addressStorageTestSeams.writeStructuredAddressCache(candidateB, addressB);
assert.deepEqual(__addressStorageTestSeams.readStructuredAddressCache(candidateA), addressA, 'candidate A must only read A cache');
assert.equal(storage.has('ny-miniapp-primary-address'), false, 'cache writes require an explicit subject');
assert.deepEqual(await readPrimaryAddressWithState(), { source: 'error', runtimeCopy: { state: 'error', title: '登录状态已失效', description: '请重新登录后再读取或保存住址。', actionText: '重试' } }, 'missing session must fail closed instead of returning an empty address');

console.info('miniapp address session isolation verification passed');
