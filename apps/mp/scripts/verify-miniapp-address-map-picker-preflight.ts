import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const pageSource = readSource('src/pages/profile/address.vue');
const adapterSource = readSource('src/adapters/address-adapter.ts');
const apiSource = readSource('src/adapters/miniapp-preference-api.ts');
const packageSource = readSource('package.json');

assert.match(
  pageSource,
  /v-model="form\.province"[\s\S]*v-model="form\.city"[\s\S]*v-model="form\.district"[\s\S]*v-model="form\.detailAddress"/,
  'address page must keep the current stop line on manual structured address fields'
);
assert.match(
  pageSource,
  /v-model="form\.longitude"[\s\S]*v-model="form\.latitude"/,
  'address page must keep optional longitude and latitude inputs instead of hiding coordinate entry behind a map picker'
);
assert.match(
  pageSource,
  /汇总地址[\s\S]*保存后会生成汇总地址/,
  'address page must keep summary address generation on the existing manual form flow'
);
assert.doesNotMatch(
  pageSource,
  /chooseLocation|getLocation|openLocation|reverseGeocode|geocoder|地图选点|一键定位|当前位置|获取定位|腾讯地图|高德地图|百度地图|plugin:\/\//,
  'address page preflight must not introduce a fake or partial map-picker entry before the real flow is ready'
);

assert.match(
  adapterSource,
  /export interface AddressFormValue \{[\s\S]*summaryAddress: string;[\s\S]*longitude: string;[\s\S]*latitude: string;/,
  'address adapter must still model the current manual stop line as summary address plus optional coordinates'
);
assert.match(
  adapterSource,
  /address: value\.summaryAddress,[\s\S]*longitude: value\.longitude,[\s\S]*latitude: value\.latitude/,
  'address save path must keep writing only summary address and optional coordinates to the current API contract'
);
assert.doesNotMatch(
  adapterSource,
  /chooseLocation|getLocation|openLocation|reverseGeocode|geocoder|mock success|fake success|演示成功|120\.1551.*30\.2741/,
  'address adapter preflight must not add map SDK calls, fake geocoding, or hard-coded demo coordinates'
);

assert.match(
  apiSource,
  /export interface MiniappAddressContract \{[\s\S]*address: string;[\s\S]*longitude: string;[\s\S]*latitude: string;/,
  'miniapp address API contract must still be limited to address, longitude, and latitude'
);
assert.match(
  apiSource,
  /createMiniappAddressPayload\(input: MiniappAddressContract\)[\s\S]*address: input\.address,[\s\S]*longitude: input\.longitude \|\| undefined,[\s\S]*latitude: input\.latitude \|\| undefined/,
  'miniapp address payload must remain compatible with a later map picker by accepting only summary address and coordinates today'
);
assert.doesNotMatch(
  apiSource,
  /province|city|district|detailAddress|reverseGeocode|geocoder|chooseLocation|getLocation/,
  'miniapp address API layer must not pretend the backend already supports structured map-picker payloads'
);

assert.doesNotMatch(
  packageSource,
  /qqmap|amap|bmap|tmap|map-sdk|map sdk|geocoder/i,
  'miniapp package must not bring in a map SDK before permissions, privacy, and reverse-geocoding flow are ready'
);

console.info('miniapp address map picker preflight verification passed');
