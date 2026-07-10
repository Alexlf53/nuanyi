import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { assertSerializedExcludes } from './support/source-test-support';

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

interface MiniappApplicationPrecheckResultDto {
  canApply: boolean;
  blockReasons: string[];
  existingApplicationId?: string;
  jobId: string;
  jobTitle: string;
  companyId: string;
  companyName: string;
}

interface MiniappApplicationCreateResultDto {
  applicationId: string;
  status: string;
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

function assertSafeHttpError(
  response: { status: number; body: ApiErrorBody },
  expected: { status: number; code: string; message: string },
) {
  assert.equal(response.status, expected.status);
  assert.deepEqual(response.body, {
    success: false,
    error: {
      code: expected.code,
      message: expected.message,
    },
  });
  assertSerializedExcludes(
    response.body,
    ['debug', 'mock', 'fallback', 'token', 'dto', 'statuscode'],
    'miniapp application http error',
  );
}

async function main() {
  const { app, baseUrl } = await createApp();

  try {
    const precheckMissing = await requestJson<ApiSuccess<MiniappApplicationPrecheckResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications/precheck',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-apply-ready',
        },
        body: JSON.stringify({ jobId: 'missing-job' }),
      },
    );
    assert.equal(precheckMissing.status, 201);
    assert.equal(precheckMissing.body.success, true);
    assert.equal(precheckMissing.body.data.canApply, false);
    assert.deepEqual(precheckMissing.body.data.blockReasons, ['job_not_found']);
    assertSerializedExcludes(
      precheckMissing.body,
      ['debug', 'mock', 'fallback', 'token', 'dto', 'statuscode'],
      'miniapp application precheck http response',
    );

    const createMissing = await requestJson<ApiErrorBody | ApiSuccess<MiniappApplicationCreateResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-apply-ready',
        },
        body: JSON.stringify({ jobId: 'missing-job' }),
      },
    );
    assertSafeHttpError(createMissing as { status: number; body: ApiErrorBody }, {
      status: 404,
      code: 'MINIAPP_APPLICATION_JOB_NOT_FOUND',
      message: '职位不存在',
    });

    const precheckMissingJobId = await requestJson<ApiErrorBody | ApiSuccess<MiniappApplicationPrecheckResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications/precheck',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-apply-ready',
        },
        body: JSON.stringify({ jobId: '   ' }),
      },
    );
    assertSafeHttpError(precheckMissingJobId as { status: number; body: ApiErrorBody }, {
      status: 400,
      code: 'MINIAPP_APPLICATION_JOB_ID_REQUIRED',
      message: '职位标识不能为空',
    });

    const createMissingJobId = await requestJson<ApiErrorBody | ApiSuccess<MiniappApplicationCreateResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-apply-ready',
        },
        body: JSON.stringify({ jobId: '   ' }),
      },
    );
    assertSafeHttpError(createMissingJobId as { status: number; body: ApiErrorBody }, {
      status: 400,
      code: 'MINIAPP_APPLICATION_JOB_ID_REQUIRED',
      message: '职位标识不能为空',
    });

    const createOffline = await requestJson<ApiErrorBody | ApiSuccess<MiniappApplicationCreateResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-apply-ready',
        },
        body: JSON.stringify({ jobId: 'job-demo-offline' }),
      },
    );
    assertSafeHttpError(createOffline as { status: number; body: ApiErrorBody }, {
      status: 409,
      code: 'MINIAPP_APPLICATION_JOB_NOT_PUBLISHED',
      message: '职位尚未开放投递',
    });

    const createRealnameRequired = await requestJson<ApiErrorBody | ApiSuccess<MiniappApplicationCreateResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-realname-required',
        },
        body: JSON.stringify({ jobId: 'job-demo-1' }),
      },
    );
    assertSafeHttpError(createRealnameRequired as { status: number; body: ApiErrorBody }, {
      status: 400,
      code: 'MINIAPP_APPLICATION_REALNAME_REQUIRED',
      message: '请先完成实名认证后再投递',
    });

    const createDisabilityRequired = await requestJson<ApiErrorBody | ApiSuccess<MiniappApplicationCreateResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-disability-required',
        },
        body: JSON.stringify({ jobId: 'job-demo-1' }),
      },
    );
    assertSafeHttpError(createDisabilityRequired as { status: number; body: ApiErrorBody }, {
      status: 400,
      code: 'MINIAPP_APPLICATION_DISABILITY_CERTIFICATION_REQUIRED',
      message: '请先完成残疾人认证后再投递',
    });

    const createIncomplete = await requestJson<ApiErrorBody | ApiSuccess<MiniappApplicationCreateResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-new-query',
        },
        body: JSON.stringify({ jobId: 'job-demo-1' }),
      },
    );
    assertSafeHttpError(createIncomplete as { status: number; body: ApiErrorBody }, {
      status: 400,
      code: 'MINIAPP_APPLICATION_RESUME_INCOMPLETE',
      message: '请先完善简历后再投递',
    });

    const createSuccess = await requestJson<ApiSuccess<MiniappApplicationCreateResultDto>>(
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
    assert.equal(createSuccess.status, 201);
    assert.equal(createSuccess.body.success, true);
    assert.match(createSuccess.body.data.applicationId, /^application-/);
    assert.equal(createSuccess.body.data.status, 'submitted');

    const precheckDuplicate = await requestJson<ApiSuccess<MiniappApplicationPrecheckResultDto>>(
      baseUrl,
      '/api/v1/miniapp/applications/precheck',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': 'user-apply-ready',
        },
        body: JSON.stringify({ jobId: 'job-demo-1' }),
      },
    );
    assert.equal(precheckDuplicate.status, 201);
    assert.equal(precheckDuplicate.body.success, true);
    assert.equal(precheckDuplicate.body.data.canApply, false);
    assert.deepEqual(precheckDuplicate.body.data.blockReasons, ['duplicate_application']);
    assert.equal(precheckDuplicate.body.data.jobId, 'job-demo-1');
    assert.equal(precheckDuplicate.body.data.jobTitle, '客服专员');
    assert.equal(precheckDuplicate.body.data.companyId, 'company-demo-1');
    assert.equal(precheckDuplicate.body.data.companyName, '暖益科技有限公司');
    assert.equal(precheckDuplicate.body.data.existingApplicationId, createSuccess.body.data.applicationId);
    assertSerializedExcludes(
      precheckDuplicate.body,
      ['debug', 'mock', 'fallback', 'token', 'dto', 'statuscode'],
      'miniapp application duplicate precheck http response',
    );

    const createDuplicate = await requestJson<ApiErrorBody | ApiSuccess<MiniappApplicationCreateResultDto>>(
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
    assertSafeHttpError(createDuplicate as { status: number; body: ApiErrorBody }, {
      status: 409,
      code: 'MINIAPP_APPLICATION_DUPLICATE',
      message: '请勿重复投递同一职位',
    });
  } finally {
    await app.close();
  }
}

void main().then(() => {
  console.log('miniapp application http error shape contract passed');
});
