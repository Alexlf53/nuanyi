import assert from 'node:assert/strict';

import { AppConfigService } from '../src/modules/foundation/config/config.service';
import { createLocationGeocodingProvider } from '../src/modules/foundation/location/location-geocoding.provider';

async function main() {
  const originalFetch = globalThis.fetch;
  const originalAk = process.env.BAIDU_MAP_AK;
  const originalSk = process.env.BAIDU_MAP_SK;
  const originalNodeEnv = process.env.NODE_ENV;
  const originalGeocodingProvider = process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER;
  const originalStaticMapProvider = process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER;

  try {
    process.env.NODE_ENV = 'development';
    process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER = 'mock';
    process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER = 'mock';
    assert.throws(() => new AppConfigService().locationGeocodingProvider, /仅允许在测试环境使用/);
    assert.throws(() => new AppConfigService().locationStaticMapProvider, /仅允许在测试环境使用/);
    delete process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER;
    delete process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER;
    process.env.BAIDU_MAP_AK = 'test-ak';
    process.env.BAIDU_MAP_SK = 'test-sk';
    let requestUrl = '';
    globalThis.fetch = async (input) => {
      requestUrl = String(input);
      return Response.json({ status: 0, result: { location: { lng: 120.15507, lat: 30.274084 } } });
    };

    const result = await createLocationGeocodingProvider(new AppConfigService()).geocode({
      address: '浙江省杭州市西湖区文三路 90 号',
      city: '杭州市',
    });

    assert.equal(result.longitude, 120.15507);
    assert.equal(result.latitude, 30.274084);
    assert.match(requestUrl, /[?&]sn=[a-f0-9]{32}$/);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalAk === undefined) {
      delete process.env.BAIDU_MAP_AK;
    } else {
      process.env.BAIDU_MAP_AK = originalAk;
    }
    if (originalSk === undefined) {
      delete process.env.BAIDU_MAP_SK;
    } else {
      process.env.BAIDU_MAP_SK = originalSk;
    }
    if (originalNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalNodeEnv;
    }
    if (originalGeocodingProvider === undefined) {
      delete process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER;
    } else {
      process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER = originalGeocodingProvider;
    }
    if (originalStaticMapProvider === undefined) {
      delete process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER;
    } else {
      process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER = originalStaticMapProvider;
    }
  }
}

void main().then(() => console.log('location geocoding provider contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
