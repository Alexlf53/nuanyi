import assert from 'node:assert/strict';
import { createMiniappAddressPayload, normalizeMiniappAddressContract } from '../src/adapters/miniapp-preference-api.ts';

const address = normalizeMiniappAddressContract({
  address: '浙江省杭州市西湖区文三路 1 号',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  detailAddress: '文三路 1 号',
  longitude: 120.1551,
  latitude: '30.2741'
});

assert.deepEqual(address, {
  address: '浙江省杭州市西湖区文三路 1 号',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  detailAddress: '文三路 1 号',
  longitude: '120.1551',
  latitude: '30.2741'
});
assert.deepEqual(createMiniappAddressPayload(address), {
  address: '浙江省杭州市西湖区文三路 1 号',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  detailAddress: '文三路 1 号',
  longitude: 120.1551,
  latitude: 30.2741
});

console.info('miniapp address api contract readback verification passed');
