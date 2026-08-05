import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiErrorBody {
  success?: false;
  error?: {
    code?: string;
    message?: string;
  } | string;
  message?: string;
  statusCode?: number;
}

interface MiniappApplicationCreateResultDto {
  applicationId: string;
  status: string;
}

interface MiniappApplicationListDto {
  applicationId: string;
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

export async function runMiniappSelfScopeContract() {
  const { app, baseUrl } = await createApp();

  try {
    const created = await requestJson<ApiSuccess<MiniappApplicationCreateResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-apply-ready',
        },
        body: JSON.stringify({ jobId: 'job-demo-1' }),
      },
    );
    assert.equal(created.status, 201);
    assert.match(created.body.data.applicationId, /^application-/);
    assert.equal(created.body.data.status, 'submitted');

    const ownList = await requestJson<ApiSuccess<{ items: MiniappApplicationListDto[] }>>(
      baseUrl,
      '/api/v1/miniapp/applications?page=1&pageSize=20',
      {
        headers: {
          'x-miniapp-session-user-id': 'user-apply-ready',
        },
      },
    );
    assert.equal(ownList.status, 200);
    assert.equal(
      ownList.body.data.items.some((item) => item.applicationId === created.body.data.applicationId),
      true,
    );

    const otherList = await requestJson<ApiSuccess<{ items: MiniappApplicationListDto[] }>>(
      baseUrl,
      '/api/v1/miniapp/applications?page=1&pageSize=20',
      {
        headers: {
          'x-miniapp-session-user-id': 'user-demo-1',
        },
      },
    );
    assert.equal(otherList.status, 200);
    assert.equal(
      otherList.body.data.items.some((item) => item.applicationId === created.body.data.applicationId),
      false,
    );

    const otherDetail = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/miniapp/applications/${created.body.data.applicationId}`,
      {
        headers: {
          'x-miniapp-session-user-id': 'user-demo-1',
        },
      },
    );
    assert.equal(otherDetail.status, 404);
    assert.equal(JSON.stringify(otherDetail.body).includes('Application not found'), true);
  } finally {
    await app.close();
  }
}

if (process.argv[1]?.endsWith('miniapp-self-scope-contract.test.ts')) {
  void runMiniappSelfScopeContract().then(() => {
    console.log('miniapp self scope contract passed');
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
