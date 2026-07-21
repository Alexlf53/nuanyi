import assert from 'node:assert/strict';
import { __addressStorageTestSeams, savePrimaryAddress } from '../src/adapters/address-adapter.ts';

globalThis.uni = { getStorageSync() { return undefined; }, setStorageSync() {}, removeStorageSync() {} } as typeof uni;

assert.throws(() => __addressStorageTestSeams.normalizeAddressField(' ', '省'), /请输入省/);
assert.throws(() => __addressStorageTestSeams.normalizeDetailAddress(' '.repeat(1)), /请输入详细地址/);
assert.throws(() => __addressStorageTestSeams.normalizeCoordinate('181', '经度', /^-?(?:180(?:\.0+)?|(?:1[0-7]\d|[1-9]?\d)(?:\.\d+)?)$/), /经度格式不正确/);
assert.throws(() => __addressStorageTestSeams.normalizeCoordinate('-91', '纬度', /^-?(?:90(?:\.0+)?|(?:[1-8]?\d)(?:\.\d+)?)$/), /纬度格式不正确/);
await assert.rejects(() => savePrimaryAddress({ province: '', city: '杭州市', district: '西湖区', detailAddress: '文三路 1 号', summaryAddress: '', longitude: '', latitude: '' }), /请输入省/);
await assert.rejects(() => savePrimaryAddress({ province: '浙江省', city: '杭州市', district: '西湖区', detailAddress: '文三路 1 号', summaryAddress: '', longitude: '181', latitude: '' }), /经度格式不正确/);

console.info('miniapp address form validation verification passed');
