import assert from 'node:assert/strict';
import { __addressStorageTestSeams } from '../src/adapters/address-adapter.ts';

type StorageValue = string | Record<string, unknown> | undefined;

const storage = new Map<string, StorageValue>();

globalThis.uni = {
  getStorageSync(key: string) {
    return storage.get(key);
  },
  setStorageSync(key: string, value: StorageValue) {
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

setSession('candidate-a');
assert.equal(
  __addressStorageTestSeams.getAddressStorageKey(),
  'ny-miniapp-primary-address:candidate-a',
  'address fallback key must include the active candidate subject'
);
__addressStorageTestSeams.writeLocalAddress({
  addressText: 'A 用户住址',
  longitude: '120.1',
  latitude: '30.2'
});

setSession('candidate-b');
assert.equal(
  __addressStorageTestSeams.getAddressStorageKey(),
  'ny-miniapp-primary-address:candidate-b',
  'address fallback key must change with the active candidate subject'
);
assert.deepEqual(
  __addressStorageTestSeams.loadPrimaryAddress(),
  {
    addressText: '',
    longitude: '',
    latitude: ''
  },
  'candidate B must not read candidate A local fallback data'
);
__addressStorageTestSeams.writeLocalAddress({
  addressText: 'B 用户住址',
  longitude: '121.3',
  latitude: '31.4'
});

setSession('candidate-a');
assert.deepEqual(
  __addressStorageTestSeams.loadPrimaryAddress(),
  {
    addressText: 'A 用户住址',
    longitude: '120.1',
    latitude: '30.2'
  },
  'candidate A must read only its own local fallback data after B writes another address'
);

setSession();
assert.equal(
  __addressStorageTestSeams.getAddressStorageKey(),
  undefined,
  'address fallback key must fail closed when the current candidate subject is missing'
);
__addressStorageTestSeams.writeLocalAddress({
  addressText: '无会话住址',
  longitude: '0',
  latitude: '0'
});
assert.equal(
  storage.has('ny-miniapp-primary-address'),
  false,
  'address fallback must not write a global storage key when the candidate subject is missing'
);
assert.deepEqual(
  __addressStorageTestSeams.loadPrimaryAddress(),
  {
    addressText: '',
    longitude: '',
    latitude: ''
  },
  'address fallback must return an empty state instead of reading a global key when the candidate subject is missing'
);

console.info('miniapp address session isolation verification passed');
