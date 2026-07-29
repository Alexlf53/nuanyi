import assert from 'node:assert/strict';

import { AppConfigService } from '../src/modules/foundation/config/config.service';
import {
  BaiduLocationStaticMapProvider,
  LocationStaticMapError,
} from '../src/modules/foundation/location/location-static-map.provider';

async function main() {
  const originalFetch = globalThis.fetch;
  const originalAk = process.env.BAIDU_MAP_AK;
  const originalSk = process.env.BAIDU_MAP_SK;

  try {
    process.env.BAIDU_MAP_AK = 'test-ak';
    process.env.BAIDU_MAP_SK = 'test-sk';
    const config = new AppConfigService();
    const provider = new BaiduLocationStaticMapProvider(config);

    let requestUrl = '';
    globalThis.fetch = async (input) => {
      requestUrl = String(input);
      return new Response(Buffer.from('png-image'), {
        status: 200,
        headers: { 'content-type': 'image/png' },
      });
    };
    const success = await provider.render({
      longitude: 120.15507,
      latitude: 30.274084,
      coordinateSystem: 'BD-09',
      width: 640,
      height: 360,
      zoom: 16,
    });
    assert.equal(success.mimeType, 'image/png');
    assert.deepEqual(success.bytes, Buffer.from('png-image'));
    assert.match(requestUrl, /[?&]sn=[a-f0-9]{32}$/);

    globalThis.fetch = async () =>
      new Response('not-an-image', {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });
    await assert.rejects(
      provider.render({
        longitude: 120.15507,
        latitude: 30.274084,
        coordinateSystem: 'BD-09',
        width: 640,
        height: 360,
        zoom: 16,
      }),
      (error: unknown) => error instanceof LocationStaticMapError && error.code === 'LOCATION_STATIC_MAP_INVALID_RESPONSE',
    );

    globalThis.fetch = async () => new Response('upstream failed', { status: 500 });
    await assert.rejects(
      provider.render({
        longitude: 120.15507,
        latitude: 30.274084,
        coordinateSystem: 'BD-09',
        width: 640,
        height: 360,
        zoom: 16,
      }),
      (error: unknown) => error instanceof LocationStaticMapError && error.code === 'LOCATION_STATIC_MAP_UPSTREAM_UNAVAILABLE',
    );

    delete process.env.BAIDU_MAP_AK;
    delete process.env.BAIDU_MAP_SK;
    const unconfiguredProvider = new BaiduLocationStaticMapProvider(new AppConfigService());
    await assert.rejects(
      unconfiguredProvider.render({
        longitude: 120.15507,
        latitude: 30.274084,
        coordinateSystem: 'BD-09',
        width: 640,
        height: 360,
        zoom: 16,
      }),
      (error: unknown) => error instanceof LocationStaticMapError && error.code === 'LOCATION_STATIC_MAP_PROVIDER_UNCONFIGURED',
    );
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
  }
}

void main().then(() => console.log('location static map provider contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
