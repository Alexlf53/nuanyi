import assert from 'node:assert/strict';
import { __addressStorageTestSeams, readPrimaryAddressWithState, savePrimaryAddress } from '../src/adapters/address-adapter.ts';

const storage = new Map<string, unknown>();
globalThis.uni = {
  getStorageSync(key: string) { return storage.get(key); },
  setStorageSync(key: string, value: unknown) { storage.set(key, value); },
  removeStorageSync(key: string) { storage.delete(key); }
} as typeof uni;

storage.set('nuanyi-miniapp-session', { userId: 'candidate-a', token: 'token-a' });
const input = { province: '浙江省', city: '杭州市', district: '西湖区', detailAddress: '文三路 1 号', summaryAddress: '', longitude: '120.1551', latitude: '30.2741' };
assert.equal(__addressStorageTestSeams.composeStructuredAddress(input), '浙江省杭州市西湖区文三路 1 号');

const originalFetch = __addressStorageTestSeams.addressApiSeam.fetch;
const originalSave = __addressStorageTestSeams.addressApiSeam.save;
let savedPayload: unknown;
__addressStorageTestSeams.addressApiSeam.save = async (payload) => {
  savedPayload = payload;
  return payload;
};
__addressStorageTestSeams.addressApiSeam.fetch = async () => ({
  address: '浙江省杭州市西湖区文三路 1 号',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  detailAddress: '文三路 1 号',
  longitude: '120.1551',
  latitude: '30.2741'
});
assert.deepEqual(await savePrimaryAddress(input), { ...input, summaryAddress: '浙江省杭州市西湖区文三路 1 号' });
assert.deepEqual(savedPayload, {
  address: '浙江省杭州市西湖区文三路 1 号',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  detailAddress: '文三路 1 号',
  longitude: '120.1551',
  latitude: '30.2741'
});
assert.deepEqual(await readPrimaryAddressWithState(), { source: 'api', data: { ...input, summaryAddress: '浙江省杭州市西湖区文三路 1 号' } });
__addressStorageTestSeams.addressApiSeam.fetch = async () => ({ address: '', longitude: '', latitude: '' });
assert.deepEqual(await readPrimaryAddressWithState(), { source: 'empty' }, 'API no-address response must stay distinct from failure');
__addressStorageTestSeams.addressApiSeam.fetch = async () => { throw new Error('住址加载失败'); };
assert.deepEqual(await readPrimaryAddressWithState(), { source: 'error', runtimeCopy: { state: 'error', title: '住址暂不可用', description: '住址加载失败', actionText: '重试' } }, 'API failure must not return cache success');
__addressStorageTestSeams.addressApiSeam.fetch = originalFetch;
__addressStorageTestSeams.addressApiSeam.save = originalSave;

console.info('miniapp address structured fields verification passed');
