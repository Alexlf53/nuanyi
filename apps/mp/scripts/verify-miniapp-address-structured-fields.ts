import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __addressStorageTestSeams, savePrimaryAddress } from '../src/adapters/address-adapter.ts';
import { __miniappAddressContractTestSeams } from '../src/adapters/miniapp-preference-api.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const pageSource = readSource('src/pages/profile/address.vue');
const adapterSource = readSource('src/adapters/address-adapter.ts');
const apiSource = readSource('src/adapters/miniapp-preference-api.ts');

assert.match(pageSource, /v-model="form\.province"[\s\S]*v-model="form\.city"[\s\S]*v-model="form\.district"[\s\S]*v-model="form\.detailAddress"/, 'address page must expose province, city, district, and detail fields');
assert.match(pageSource, /汇总地址[\s\S]*form\.summaryAddress \|\| '保存后会生成汇总地址'/, 'address page must expose a summary address field without guessing historical splits');
assert.match(pageSource, /aria-label="省，必填，最多32个字"[\s\S]*aria-label="市，必填，最多32个字"[\s\S]*aria-label="区县，必填，最多32个字"[\s\S]*aria-label="详细地址，必填，最多200个字"/, 'address page must keep readable structured-field labels');

assert.match(adapterSource, /export interface AddressFormValue \{[\s\S]*province: string;[\s\S]*city: string;[\s\S]*district: string;[\s\S]*detailAddress: string;[\s\S]*summaryAddress: string;/, 'address adapter must define structured address fields');
assert.match(adapterSource, /const legacySummary =[\s\S]*addressText/, 'address readback must stay compatible with historical addressText fallback without guessing structured fields');
assert.match(adapterSource, /province: '',[\s\S]*city: '',[\s\S]*district: '',[\s\S]*detailAddress: '',[\s\S]*summaryAddress: response\.address/, 'address API readback must preserve summary address while leaving unknown structured fields empty');
assert.match(adapterSource, /export function composeStructuredAddress/, 'address adapter must centralize structured-to-summary address composition');
assert.match(adapterSource, /const summaryAddress = composeStructuredAddress\(\{ province, city, district, detailAddress \}\)/, 'address save path must build the summary address from structured fields');
assert.match(adapterSource, /address: value\.summaryAddress/, 'address save payload must keep the current API contract on address text');
assert.match(adapterSource, /return syncPrimaryAddressFromApi\(value\)/, 'address save success must reread through the API seam while preserving the current structured fields');
assert.doesNotMatch(adapterSource, /mock success|fake success|演示成功/, 'structured address work must not introduce mock success');

assert.match(apiSource, /export interface MiniappAddressContract \{[\s\S]*address: string;[\s\S]*longitude: string;[\s\S]*latitude: string;/, 'address API client contract must stay on address/longitude/latitude');
assert.match(apiSource, /createMiniappAddressPayload[\s\S]*address: input\.address/, 'address API payload must keep the current address field name');
assert.doesNotMatch(apiSource, /province|city|district|detailAddress/, 'structured address fields must not leak into the API runtime contract');

assert.equal(
  __addressStorageTestSeams.composeStructuredAddress({
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    detailAddress: '文三路 1 号'
  }),
  '浙江省杭州市西湖区文三路 1 号',
  'structured address composition must generate the saved summary address in order'
);
assert.throws(() => __addressStorageTestSeams.normalizeAddressField(' ', '省'), /请输入省/, 'structured address save must reject blank province');
assert.throws(() => __addressStorageTestSeams.normalizeDetailAddress(' '), /请输入详细地址/, 'structured address save must reject blank detail address');

assert.deepEqual(
  __miniappAddressContractTestSeams.createMiniappAddressPayload({
    address: '浙江省杭州市西湖区文三路 1 号',
    longitude: '',
    latitude: '30.2741'
  }),
  {
    address: '浙江省杭州市西湖区文三路 1 号',
    longitude: undefined,
    latitude: '30.2741'
  },
  'structured address save must still use the existing API payload contract'
);

assert.deepEqual(
  __addressStorageTestSeams.mergeStructuredAddressFields(
    {
      province: '浙江省',
      city: '杭州市',
      district: '西湖区',
      detailAddress: '文三路 1 号',
      summaryAddress: '浙江省杭州市西湖区文三路 1 号'
    },
    {
      address: '浙江省杭州市西湖区文三路 1 号',
      longitude: '120.1551',
      latitude: '30.2741'
    }
  ),
  {
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    detailAddress: '文三路 1 号',
    summaryAddress: '浙江省杭州市西湖区文三路 1 号'
  },
  'summary-only API readback must preserve the current structured fields when the saved summary address matches'
);

globalThis.uni = {
  getStorageSync() {
    return undefined;
  },
  setStorageSync() {},
  removeStorageSync() {}
} as typeof uni;

const originalFetchAddress = __addressStorageTestSeams.addressApiSeam.fetch;
const originalSaveAddress = __addressStorageTestSeams.addressApiSeam.save;

__addressStorageTestSeams.addressApiSeam.save = async (payload) => payload;
__addressStorageTestSeams.addressApiSeam.fetch = async () => ({
  address: '浙江省杭州市西湖区文三路 1 号',
  longitude: '120.1551',
  latitude: '30.2741'
});

assert.deepEqual(
  await savePrimaryAddress({
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    detailAddress: '文三路 1 号',
    summaryAddress: '',
    longitude: '120.1551',
    latitude: '30.2741'
  }),
  {
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    detailAddress: '文三路 1 号',
    summaryAddress: '浙江省杭州市西湖区文三路 1 号',
    longitude: '120.1551',
    latitude: '30.2741'
  },
  'save success must preserve the current structured fields after the API reread returns only the summary address'
);

await assert.rejects(
  () => savePrimaryAddress({
    province: '',
    city: '杭州市',
    district: '西湖区',
    detailAddress: '文三路 1 号',
    summaryAddress: '',
    longitude: '',
    latitude: ''
  }),
  /请输入省/,
  'structured address save must validate required fields at the boundary'
);

__addressStorageTestSeams.addressApiSeam.fetch = originalFetchAddress;
__addressStorageTestSeams.addressApiSeam.save = originalSaveAddress;

console.info('miniapp address structured fields verification passed');
