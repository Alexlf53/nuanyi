import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  success?: false;
  error?: { code?: string; message?: string | string[] };
}

interface Expectation {
  expectationId: string;
  title: string;
  cities: string[];
  salaryExpectation?: string;
  industries?: string[];
  isCurrent: boolean;
}

interface CurrentExpectationProfile {
  expectationId: string;
  expectedPosition: string;
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function headers(userId?: string): HeadersInit {
  return {
    'content-type': 'application/json',
    ...(userId ? { 'x-miniapp-session-user-id': userId } : {}),
  };
}

async function main() {
  const suffix = randomUUID();
  const ownerId = `job-expectation-owner-${suffix}`;
  const otherUserId = `job-expectation-other-${suffix}`;
  const first = { title: '数据标注专员', cities: ['杭州市'], salaryExpectation: '5000-7000', industries: ['互联网'] };
  let expectationId = '';

  const runtime = await createApp();
  try {
    const unauthenticated = await requestJson<ApiError>(runtime.baseUrl, '/api/v1/miniapp/job-expectations');
    assert.equal(unauthenticated.status, 401);
    assert.equal(unauthenticated.body.error?.code, 'AUTH_REQUEST_CONTEXT_REQUIRED');

    const invalid = await requestJson<ApiError>(runtime.baseUrl, '/api/v1/miniapp/job-expectations', {
      method: 'POST', headers: headers(ownerId), body: JSON.stringify({ ...first, cities: [] }),
    });
    assert.equal(invalid.status, 400);

    const created = await requestJson<ApiSuccess<{ items: Expectation[] }>>(runtime.baseUrl, '/api/v1/miniapp/job-expectations', {
      method: 'POST', headers: headers(ownerId), body: JSON.stringify(first),
    });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    assert.equal(created.body.data.items.length, 1);
    assert.equal(created.body.data.items[0]?.title, first.title);
    assert.equal(created.body.data.items[0]?.isCurrent, true);
    expectationId = created.body.data.items[0]!.expectationId;

    const currentProfile = await requestJson<ApiSuccess<CurrentExpectationProfile>>(
      runtime.baseUrl,
      '/api/v1/miniapp/profile/job-expectation',
      { headers: headers(ownerId) },
    );
    assert.equal(currentProfile.status, 200, JSON.stringify(currentProfile.body));
    assert.equal(currentProfile.body.data.expectationId, expectationId);

    const savedCurrentProfile = await requestJson<ApiSuccess<CurrentExpectationProfile>>(
      runtime.baseUrl,
      '/api/v1/miniapp/profile/job-expectation',
      {
        method: 'PUT',
        headers: headers(ownerId),
        body: JSON.stringify({ expectedPosition: '资料维护数据标注专员' }),
      },
    );
    assert.equal(savedCurrentProfile.status, 200, JSON.stringify(savedCurrentProfile.body));
    assert.equal(savedCurrentProfile.body.data.expectedPosition, '资料维护数据标注专员');

    const listedAfterProfileSave = await requestJson<ApiSuccess<{ items: Expectation[] }>>(
      runtime.baseUrl,
      '/api/v1/miniapp/job-expectations',
      { headers: headers(ownerId) },
    );
    assert.equal(listedAfterProfileSave.status, 200, JSON.stringify(listedAfterProfileSave.body));
    assert.equal(listedAfterProfileSave.body.data.items[0]?.title, '资料维护数据标注专员');

    const updated = await requestJson<ApiSuccess<{ items: Expectation[] }>>(runtime.baseUrl, `/api/v1/miniapp/job-expectations/${expectationId}`, {
      method: 'PUT', headers: headers(ownerId), body: JSON.stringify({ ...first, title: '无障碍数据标注专员' }),
    });
    assert.equal(updated.status, 200, JSON.stringify(updated.body));
    assert.equal(updated.body.data.items[0]?.title, '无障碍数据标注专员');

    const crossUser = await requestJson<ApiError>(runtime.baseUrl, `/api/v1/miniapp/job-expectations/${expectationId}`, {
      method: 'DELETE', headers: headers(otherUserId),
    });
    assert.equal(crossUser.status, 403);

    let secondExpectationId = '';
    for (const title of ['客服专员', '行政助理']) {
      const response = await requestJson<ApiSuccess<{ items: Expectation[] }>>(runtime.baseUrl, '/api/v1/miniapp/job-expectations', {
        method: 'POST', headers: headers(ownerId), body: JSON.stringify({ ...first, title }),
      });
      assert.equal(response.status, 201, JSON.stringify(response.body));
      if (title === '客服专员') secondExpectationId = response.body.data.items.find((item) => item.title === title)!.expectationId;
    }

    const setCurrent = await requestJson<ApiSuccess<{ items: Expectation[] }>>(
      runtime.baseUrl,
      `/api/v1/miniapp/job-expectations/${secondExpectationId}/current`,
      { method: 'PUT', headers: headers(ownerId) },
    );
    assert.equal(setCurrent.status, 200, JSON.stringify(setCurrent.body));
    assert.equal(setCurrent.body.data.items.filter((item) => item.isCurrent).length, 1);
    assert.equal(setCurrent.body.data.items.find((item) => item.isCurrent)?.expectationId, secondExpectationId);

    const crossUserSetCurrent = await requestJson<ApiError>(
      runtime.baseUrl,
      `/api/v1/miniapp/job-expectations/${secondExpectationId}/current`,
      { method: 'PUT', headers: headers(otherUserId) },
    );
    assert.equal(crossUserSetCurrent.status, 403);
    assert.equal(crossUserSetCurrent.body.error?.code, 'AUTH_DATA_SCOPE_DENIED');

    const currentAfterSet = await requestJson<ApiSuccess<CurrentExpectationProfile>>(
      runtime.baseUrl,
      '/api/v1/miniapp/profile/job-expectation',
      { headers: headers(ownerId) },
    );
    assert.equal(currentAfterSet.status, 200, JSON.stringify(currentAfterSet.body));
    assert.equal(currentAfterSet.body.data.expectationId, secondExpectationId);
    const overLimit = await requestJson<ApiError>(runtime.baseUrl, '/api/v1/miniapp/job-expectations', {
      method: 'POST', headers: headers(ownerId), body: JSON.stringify({ ...first, title: '超出上限' }),
    });
    assert.equal(overLimit.status, 400);
    assert.equal(overLimit.body.error?.code, 'MINIAPP_JOB_EXPECTATION_LIMIT_REACHED');
  } finally {
    await runtime.app.close();
  }

  const restarted = await createApp();
  try {
    const listed = await requestJson<ApiSuccess<{ items: Expectation[] }>>(restarted.baseUrl, '/api/v1/miniapp/job-expectations', {
      headers: headers(ownerId),
    });
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    assert.equal(listed.body.data.items.length, 3);
    assert.equal(listed.body.data.items[0]?.title, '客服专员');

    const currentAfterRestart = await requestJson<ApiSuccess<CurrentExpectationProfile>>(
      restarted.baseUrl,
      '/api/v1/miniapp/profile/job-expectation',
      { headers: headers(ownerId) },
    );
    assert.equal(currentAfterRestart.status, 200, JSON.stringify(currentAfterRestart.body));
    assert.equal(currentAfterRestart.body.data.expectedPosition, '客服专员');

    const deleted = await requestJson<ApiSuccess<{ items: Expectation[] }>>(restarted.baseUrl, `/api/v1/miniapp/job-expectations/${expectationId}`, {
      method: 'DELETE', headers: headers(ownerId),
    });
    assert.equal(deleted.status, 200, JSON.stringify(deleted.body));
    assert.equal(deleted.body.data.items.length, 2);
  } finally {
    await restarted.prisma.miniappJobExpectation.deleteMany({ where: { userId: { in: [ownerId, otherUserId] } } });
    await restarted.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => console.log('miniapp job expectation contract passed'));
