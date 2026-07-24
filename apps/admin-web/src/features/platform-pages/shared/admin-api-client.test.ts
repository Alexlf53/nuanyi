import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { readAdminApiErrorMessage, requestAdminJson } from './admin-api-client';

describe('admin API error policy', () => {
  it('uses the approved permission message for 403 responses', async () => {
    assert.equal(
      await readAdminApiErrorMessage(new Response(JSON.stringify({ message: 'raw permission detail' }), { status: 403 })),
      '暂无权限，请联系管理员',
    );
  });

  it('uses the approved network message for 5xx responses', async () => {
    assert.equal(
      await readAdminApiErrorMessage(new Response('upstream unavailable', { status: 503 })),
      '网络繁忙，刷新重试',
    );
  });

  it('maps rejected fetch requests to the approved network message', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => { throw new TypeError('network unavailable'); };

    try {
      await assert.rejects(
        requestAdminJson('/api/v1/admin/settings/roles', {
          createError: (message, status) => Object.assign(new Error(message), { status }),
        }),
        (error: unknown) => error instanceof Error
          && error.message === '网络繁忙，刷新重试'
          && (error as Error & { status?: number }).status === 0,
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
