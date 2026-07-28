import assert from 'node:assert/strict';
import { savePendingAddressRegionSelection, takePendingAddressRegionSelection } from '../src/adapters/address-region-selection';

const storage = new Map<string, unknown>();

Object.assign(globalThis, {
  uni: {
    getStorageSync(key: string) {
      return storage.get(key);
    },
    setStorageSync(key: string, value: unknown) {
      storage.set(key, value);
    },
    removeStorageSync(key: string) {
      storage.delete(key);
    }
  }
});

assert.equal(takePendingAddressRegionSelection(), undefined);

savePendingAddressRegionSelection({
  province: '浙江省',
  city: '杭州市',
  district: '余杭区'
});

assert.deepEqual(takePendingAddressRegionSelection(), {
  province: '浙江省',
  city: '杭州市',
  district: '余杭区'
});
assert.equal(takePendingAddressRegionSelection(), undefined);
