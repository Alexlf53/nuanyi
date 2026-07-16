import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __addressStorageTestSeams, savePrimaryAddress } from '../src/adapters/address-adapter.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const pageSource = readSource('src/pages/profile/address.vue');
const adapterSource = readSource('src/adapters/address-adapter.ts');

assert.match(pageSource, /textarea[\s\S]*maxlength="200"/, 'address page must cap address input length at the form boundary');
assert.match(pageSource, /经度[\s\S]*maxlength="16"/, 'address page must cap longitude input length at the form boundary');
assert.match(pageSource, /纬度[\s\S]*maxlength="16"/, 'address page must cap latitude input length at the form boundary');

assert.match(adapterSource, /if \(!addressText\) \{\s*throw new Error\('请输入住址'\);/, 'address adapter must reject blank address input at the form boundary');
assert.match(adapterSource, /if \(addressText\.length > MAX_ADDRESS_TEXT_LENGTH\) \{[\s\S]*住址最多填写/, 'address adapter must reject overlong address input with readable copy');
assert.match(adapterSource, /normalizeCoordinate\(input\.longitude, '经度', LONGITUDE_PATTERN\)/, 'address adapter must validate longitude format at the adapter boundary');
assert.match(adapterSource, /normalizeCoordinate\(input\.latitude, '纬度', LATITUDE_PATTERN\)/, 'address adapter must validate latitude format at the adapter boundary');
assert.doesNotMatch(adapterSource, /mock success|fake success|演示成功/, 'address validation must not introduce mock success paths');

assert.equal(__addressStorageTestSeams.normalizeCoordinate(' 120.1551 ', '经度', /^-?(?:180(?:\.0+)?|(?:1[0-7]\d|[1-9]?\d)(?:\.\d+)?)$/), '120.1551', 'longitude validation must trim valid numeric input');
assert.equal(__addressStorageTestSeams.normalizeCoordinate('', '纬度', /^-?(?:90(?:\.0+)?|(?:[1-8]?\d)(?:\.\d+)?)$/), '', 'latitude validation may stay empty because the field is optional');
assert.throws(() => __addressStorageTestSeams.normalizeCoordinate('181', '经度', /^-?(?:180(?:\.0+)?|(?:1[0-7]\d|[1-9]?\d)(?:\.\d+)?)$/), /经度格式不正确/, 'longitude validation must reject values outside the valid range');
assert.throws(() => __addressStorageTestSeams.normalizeCoordinate('-91', '纬度', /^-?(?:90(?:\.0+)?|(?:[1-8]?\d)(?:\.\d+)?)$/), /纬度格式不正确/, 'latitude validation must reject values outside the valid range');

globalThis.uni = {
  getStorageSync() {
    return undefined;
  },
  setStorageSync() {},
  removeStorageSync() {}
} as typeof uni;

await assert.rejects(() => savePrimaryAddress({ addressText: '   ', longitude: '', latitude: '' }), /请输入住址/, 'save must reject blank address text');
await assert.rejects(() => savePrimaryAddress({ addressText: 'A'.repeat(201), longitude: '', latitude: '' }), /住址最多填写 200 个字/, 'save must reject overlong address text');
await assert.rejects(() => savePrimaryAddress({ addressText: '杭州住址', longitude: '181', latitude: '' }), /经度格式不正确/, 'save must reject invalid longitude');
await assert.rejects(() => savePrimaryAddress({ addressText: '杭州住址', longitude: '', latitude: '-91' }), /纬度格式不正确/, 'save must reject invalid latitude');

console.info('miniapp address form validation verification passed');
