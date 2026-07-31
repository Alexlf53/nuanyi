import assert from 'node:assert/strict';
import { __addressStorageTestSeams, getNearbyJobDependencyState } from '../src/adapters/address-adapter.ts';
import { getNearbyAddressPrompt } from '../src/pages/jobs/nearby-address-prompt.ts';

const storage = new Map<string, unknown>();
globalThis.uni = {
  getStorageSync(key: string) { return storage.get(key); },
  setStorageSync(key: string, value: unknown) { storage.set(key, value); },
  removeStorageSync(key: string) { storage.delete(key); }
} as typeof uni;

storage.set('nuanyi-miniapp-session', { userId: 'candidate-nearby', token: 'token' });
assert.deepEqual(getNearbyJobDependencyState(), { state: 'missing-address' });
assert.deepEqual(getNearbyAddressPrompt('missing-address'), {
  title: '请完善住址',
  content: '请先完善住址，再查看附近职位。'
});
__addressStorageTestSeams.writeStructuredAddressCache('candidate-nearby', { province: '浙江省', city: '杭州市', district: '西湖区', detailAddress: '文三路 1 号', summaryAddress: '浙江省杭州市西湖区文三路 1 号', longitude: '', latitude: '' });
assert.deepEqual(getNearbyJobDependencyState(), { state: 'missing-coordinates' });
assert.deepEqual(getNearbyAddressPrompt('missing-coordinates'), {
  title: '请完善住址',
  content: '请完善住址并补充定位信息，再查看附近职位。'
});
__addressStorageTestSeams.writeStructuredAddressCache('candidate-nearby', { province: '浙江省', city: '杭州市', district: '西湖区', detailAddress: '文三路 1 号', summaryAddress: '浙江省杭州市西湖区文三路 1 号', longitude: '120.1551', latitude: '30.2741' });
assert.deepEqual(getNearbyJobDependencyState(), { state: 'ready' });

console.info('miniapp address nearby job dependency verification passed');
