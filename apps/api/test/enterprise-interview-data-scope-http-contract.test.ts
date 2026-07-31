import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';

interface ApiErrorBody {
  success: false;
  error?: {
    code?: string;
    message?: string;
  };
  message?: string;
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; domain: ResumeLeadDomainService }> {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return {
    app,
    baseUrl: await app.getUrl(),
    domain: app.get(ResumeLeadDomainService),
  };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);

  return {
    status: response.status,
    body: await response.json() as T,
  };
}

export async function runEnterpriseInterviewDataScopeHttpContract() {
  const { app, baseUrl, domain } = await createApp();

  try {
    const scope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };
    await domain.markEnterpriseApplicationViewed(scope, 'application-demo-1', { remark: '准备面试范围合同' });
    const invited = await domain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', {
      interviewTime: '2026-07-15T10:00:00.000Z',
      interviewMethod: 'online',
      interviewLink: 'https://meeting.example.com/scope-contract',
      remark: '范围校验面试',
    });
    const interviewId = invited.interview.interviewId;

    const deniedDetail = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/interviews/${interviewId}`,
      {
        headers: {
          'x-enterprise-session-company-id': 'company-other',
          'x-enterprise-session-account-id': 'enterprise-account-2',
          'x-enterprise-session-role-code': EnterpriseRoleCode.EnterpriseAdmin,
        },
      },
    );
    assert.equal(deniedDetail.status, 403);
    assert.deepEqual(deniedDetail.body, {
      success: false,
      error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' },
    });

    const deniedCancel = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/enterprise/interviews/${interviewId}/actions/cancel`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-enterprise-session-company-id': 'company-other',
          'x-enterprise-session-account-id': 'enterprise-account-2',
          'x-enterprise-session-role-code': EnterpriseRoleCode.EnterpriseAdmin,
        },
        body: JSON.stringify({ remark: '跨企业越权取消' }),
      },
    );
    assert.equal(deniedCancel.status, 403);
    assert.deepEqual(deniedCancel.body, {
      success: false,
      error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' },
    });

    const missingDetail = await requestJson<ApiErrorBody>(
      baseUrl,
      '/api/v1/enterprise/interviews/interview-missing',
      {
        headers: {
          'x-enterprise-session-company-id': 'company-demo-1',
          'x-enterprise-session-account-id': 'enterprise-account-1',
          'x-enterprise-session-role-code': EnterpriseRoleCode.EnterpriseAdmin,
        },
      },
    );
    assert.equal(missingDetail.status, 404);

    const validOnline = await requestJson<{ success: boolean; data?: { interview?: { interviewLink?: string } } }>(
      baseUrl,
      '/api/v1/enterprise/applications/application-demo-2/actions/invite-interview',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-enterprise-session-company-id': 'company-demo-1',
          'x-enterprise-session-account-id': 'enterprise-account-1',
          'x-enterprise-session-role-code': EnterpriseRoleCode.EnterpriseAdmin,
        },
        body: JSON.stringify({
          interviewTime: '2026-07-16T10:00:00.000Z',
          interviewMethod: 'online',
          interviewLink: 'https://meeting.example.com/online-contract',
        }),
      },
    );
    assert.equal(validOnline.status, 200);
    assert.equal(validOnline.body.data?.interview?.interviewLink, 'https://meeting.example.com/online-contract');

    const invalidOnline = await requestJson<ApiErrorBody>(
      baseUrl,
      '/api/v1/enterprise/applications/application-demo-3/actions/invite-interview',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-enterprise-session-company-id': 'company-demo-1',
          'x-enterprise-session-account-id': 'enterprise-account-1',
          'x-enterprise-session-role-code': EnterpriseRoleCode.EnterpriseAdmin,
        },
        body: JSON.stringify({ interviewMethod: 'online', interviewLocation: '不应提交' }),
      },
    );
    assert.equal(invalidOnline.status, 400);
  } finally {
    await app.close();
  }
}

if (process.argv[1]?.endsWith('enterprise-interview-data-scope-http-contract.test.ts')) {
  void runEnterpriseInterviewDataScopeHttpContract().then(() => {
    console.log('enterprise interview data scope http contract passed');
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
