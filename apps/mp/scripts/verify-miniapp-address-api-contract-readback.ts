import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createMiniappAddressPayload,
  normalizeMiniappAddressContract
} from '../src/adapters/miniapp-preference-api.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const preferenceApiSource = readSource('src/adapters/miniapp-preference-api.ts');
const addressAdapterSource = readSource('src/adapters/address-adapter.ts');

assert.match(preferenceApiSource, /const MINIAPP_PROFILE_ADDRESS_PATH = '\/api\/v1\/miniapp\/profile\/address';/, 'address API contract must stay on the miniapp profile address path');
assert.match(preferenceApiSource, /export interface MiniappAddressDto \{[\s\S]*address: string;[\s\S]*longitude\?: number \| string;[\s\S]*latitude\?: number \| string;/, 'address API DTO must keep address, longitude, and latitude field names');
assert.match(preferenceApiSource, /export interface MiniappAddressContract \{[\s\S]*address: string;[\s\S]*longitude: string;[\s\S]*latitude: string;/, 'address API client must normalize the miniapp-side contract to string fields');
assert.match(preferenceApiSource, /export function normalizeMiniappAddressContract/, 'address API client must centralize readback normalization');
assert.match(preferenceApiSource, /export function createMiniappAddressPayload/, 'address API client must centralize save payload shaping');
assert.match(preferenceApiSource, /longitude: input\.longitude \|\| undefined[\s\S]*latitude: input\.latitude \|\| undefined/, 'address save payload must encode empty coordinates as undefined instead of fake zero values');
assert.doesNotMatch(preferenceApiSource, /mock success|fake success|演示成功/, 'address API client must not add mock success paths');

assert.match(addressAdapterSource, /type MiniappAddressContract/, 'address adapter must consume the centralized API-side address contract');
assert.match(addressAdapterSource, /const response = await fetchMiniappAddress\(\);[\s\S]*addressText: response\.address[\s\S]*longitude: response\.longitude[\s\S]*latitude: response\.latitude/, 'address adapter readback must map normalized contract fields without scattered string\/number guessing');
assert.match(addressAdapterSource, /const payload: MiniappAddressContract = \{[\s\S]*address: value\.addressText[\s\S]*longitude: value\.longitude[\s\S]*latitude: value\.latitude/, 'address adapter save path must shape the payload through the centralized contract boundary');
assert.doesNotMatch(addressAdapterSource, /String\(response\.longitude\)|String\(response\.latitude\)|mock success|fake success|演示成功/, 'address adapter must not keep scattered numeric coercion or mock success handling');

assert.deepEqual(
  normalizeMiniappAddressContract({
    address: '杭州市西湖区某路 1 号',
    longitude: 120.1551,
    latitude: '30.2741'
  }),
  {
    address: '杭州市西湖区某路 1 号',
    longitude: '120.1551',
    latitude: '30.2741'
  },
  'address API readback must normalize numeric and string coordinates into the miniapp string contract'
);

assert.deepEqual(
  normalizeMiniappAddressContract({
    address: '',
    longitude: undefined,
    latitude: undefined
  }),
  {
    address: '',
    longitude: '',
    latitude: ''
  },
  'address API readback must map empty coordinate values to empty strings instead of fake numbers'
);

assert.deepEqual(
  createMiniappAddressPayload({
    address: '杭州市西湖区某路 1 号',
    longitude: '',
    latitude: '30.2741'
  }),
  {
    address: '杭州市西湖区某路 1 号',
    longitude: undefined,
    latitude: '30.2741'
  },
  'address save payload must preserve address text while omitting empty coordinates'
);

console.info('miniapp address api contract readback verification passed');
