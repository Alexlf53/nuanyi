import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __addressStorageTestSeams, getNearbyJobDependencyState } from '../src/adapters/address-adapter.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const addressSource = readSource('src/adapters/address-adapter.ts');
const jobViewSource = readSource('src/pages/jobs/job-view.ts');
const filtersSource = readSource('src/components/jobs/JobHomeFilters.vue');

const storage = new Map<string, unknown>();

globalThis.uni = {
  getStorageSync(key: string) {
    return storage.get(key);
  },
  setStorageSync(key: string, value: unknown) {
    storage.set(key, value);
  },
  removeStorageSync(key: string) {
    storage.delete(key);
  }
} as typeof uni;

const MINIAPP_SESSION_STORAGE_KEY = 'nuanyi-miniapp-session';

function setSession(userId?: string) {
  if (!userId) {
    storage.delete(MINIAPP_SESSION_STORAGE_KEY);
    return;
  }

  storage.set(MINIAPP_SESSION_STORAGE_KEY, {
    userId,
    token: `${userId}-token`
  });
}

assert.match(addressSource, /export function getNearbyJobDependencyState\(\): NearbyJobDependencyState/, 'address adapter must expose a nearby-job dependency seam');
assert.match(addressSource, /if \(!address\.addressText\.trim\(\)\) \{[\s\S]*state: 'missing-address'/, 'nearby jobs must fail closed when no saved address is available');
assert.match(addressSource, /if \(!hasValidNearbyCoordinates\(address\)\) \{[\s\S]*state: 'missing-coordinates'/, 'nearby jobs must fail closed when saved coordinates are missing or invalid');
assert.doesNotMatch(addressSource, /mock success|fake success|演示成功/, 'nearby dependency seam must not introduce mock success paths');

assert.match(jobViewSource, /getNearbyJobDependencyState\(\)/, 'job quick-filter copy must read the nearby dependency seam');
assert.match(jobViewSource, /请先去住址管理维护常用住址，再查看附近职位/, 'job quick-filter copy must guide users to maintain an address before nearby jobs');
assert.match(jobViewSource, /当前住址缺少有效经纬度，附近职位暂不可用/, 'job quick-filter copy must fail closed when coordinates are missing');
assert.match(jobViewSource, /附近排序稍后开放，当前职位列表不会改变/, 'job quick-filter copy must not pretend nearby sorting already works');
assert.match(filtersSource, /getQuickFilterToast\(filter\)/, 'job home filters must keep the nearby dependency guidance behind the existing quick-filter seam');
assert.doesNotMatch(jobViewSource, /已按附近排序|距离你最近|附近职位已更新/, 'job quick-filter copy must not claim a fake nearby sorting result');
assert.match(jobViewSource, /请先去住址管理维护常用住址，再查看附近职位/, 'nearby quick-filter source must guide the user to maintain an address when none is saved');
assert.match(jobViewSource, /当前住址缺少有效经纬度，附近职位暂不可用/, 'nearby quick-filter source must fail closed when saved coordinates are missing');
assert.match(jobViewSource, /附近排序稍后开放，当前职位列表不会改变/, 'nearby quick-filter source must not pretend nearby sorting already works');
assert.match(jobViewSource, /\$\{filter\}筛选稍后开放，当前职位列表不会改变/, 'non-nearby quick filters must keep the generic pending copy');

setSession('candidate-nearby');
assert.deepEqual(getNearbyJobDependencyState(), { state: 'missing-address' }, 'nearby jobs must require a saved address before continuing');

__addressStorageTestSeams.writeLocalAddress({
  addressText: '杭州市西湖区某路 1 号',
  longitude: '',
  latitude: ''
});
assert.deepEqual(getNearbyJobDependencyState(), { state: 'missing-coordinates' }, 'nearby jobs must fail closed when the saved address lacks coordinates');

__addressStorageTestSeams.writeLocalAddress({
  addressText: '杭州市西湖区某路 1 号',
  longitude: '120.1551',
  latitude: '30.2741'
});
assert.equal(__addressStorageTestSeams.hasValidNearbyCoordinates(__addressStorageTestSeams.loadPrimaryAddress()), true, 'saved coordinates must be treated as valid only when both longitude and latitude pass validation');
assert.deepEqual(getNearbyJobDependencyState(), { state: 'ready' }, 'nearby jobs may only proceed to readiness when a saved address has valid coordinates');

console.info('miniapp address nearby job dependency verification passed');
