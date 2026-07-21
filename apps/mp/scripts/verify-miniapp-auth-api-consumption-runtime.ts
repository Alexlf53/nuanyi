import '../../api/node_modules/reflect-metadata/Reflect.js';

import assert from 'node:assert/strict';
import { NestFactory } from '../../api/node_modules/@nestjs/core/index.js';

import { AppModule } from '../../api/src/app.module.ts';
import { requireAvailableLocalPort } from './miniapp-verification-preflight.ts';

interface INestApplication {
  setGlobalPrefix(prefix: string): void;
  listen(port: number, host: string): Promise<void>;
  close(): Promise<void>;
}

const storage = new Map<string, unknown>();
let latestSmsCode = '';

Object.assign(globalThis, {
  uni: {
    getStorageSync(key: string) {
      return storage.get(key);
    },
    setStorageSync(key: string, value: unknown) {
      storage.set(key, value);
    },
    request(options: {
      url: string;
      method: string;
      data?: unknown;
      header?: Record<string, string>;
      success(response: { statusCode: number; data: unknown }): void;
      fail(): void;
    }) {
      void fetch(options.url, {
        method: options.method,
        headers: {
          'content-type': 'application/json',
          ...options.header,
        },
        body: options.data === undefined ? undefined : JSON.stringify(options.data),
      }).then(async (response) => {
        const body = await response.text();
        const data = (body ? JSON.parse(body) : undefined) as { code?: string } | undefined;
        latestSmsCode = data?.code ?? latestSmsCode;
        options.success({ statusCode: response.status, data });
      }).catch(() => {
        options.fail();
      });
    },
    showToast() {},
  },
});

async function createApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(3001, '127.0.0.1');
  return app;
}

async function main(): Promise<void> {
  await requireAvailableLocalPort(3001, '小程序认证 runtime smoke');
  const app = await createApp();

  try {
    const session = await import('../src/adapters/miniapp-session');
    const passwordSession = await session.loginMiniappByPassword({ mobile: '13712345678', password: '123456' });
    assert.equal(passwordSession.userId, 'user-demo-1');
    assert.equal(session.getMiniappSessionContext().userId, 'user-demo-1');
    assert.equal(session.createMiniappSessionHeader().Authorization, `Bearer ${passwordSession.token}`);

    await session.sendMiniappSmsCode('13712345678', 'login');
    assert.equal(latestSmsCode.length, 6);
    const smsSession = await session.loginMiniappBySms({ mobile: '13712345678', smsCode: latestSmsCode });
    assert.equal(smsSession.userId, 'user-demo-1');

    await session.sendMiniappSmsCode('13712345678', 'reset');
    assert.equal(latestSmsCode.length, 6);
    await session.resetMiniappPassword({ mobile: '13712345678', smsCode: latestSmsCode, newPassword: '654321' });
    const resetSession = await session.loginMiniappByPassword({ mobile: '13712345678', password: '654321' });
    assert.equal(resetSession.userId, 'user-demo-1');
  } finally {
    await app.close();
  }
}

void main().then(() => {
  console.log('miniapp auth api consumption runtime passed');
}).catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
