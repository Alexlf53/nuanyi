import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';

interface ApiFailure {
  success?: false;
  message?: string;
  error?: string;
  statusCode?: number;
}

const adminHeaders = {
  'x-admin-session-account-id': 'admin-http-contract-reviewer',
  'x-admin-session-role-code': 'platform_admin',
};

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; auditTaskId: string }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  const task = await app.get(CompanyOnboardingDomainService).submit({
    companyId: 'company-http-error-fixture',
    adminMobile: '13900001234',
    companyName: '企业入驻 HTTP 错误夹具',
    companyShortName: '入驻夹具',
    unifiedSocialCreditCode: '91330106MAHTTPERR1',
    legalPersonName: '测试法人',
    companyNature: '民营企业',
    industry: '互联网/软件/信息技术',
    registeredAddress: '浙江省杭州市西湖区测试路 1 号',
    accessibilityTags: ['可远程'],
    recruitmentContactName: '测试联系人',
    recruitmentContactMobile: '13800138000',
    businessLicenseFile: {
      fileId: 'company-http-error-fixture-license',
      fileName: 'license.pdf',
      fileUrl: 'https://assets.example.com/license.pdf',
      mimeType: 'application/pdf',
    },
  });

  return { app, baseUrl: await app.getUrl(), auditTaskId: task.auditTaskId };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

async function main() {
  const originalSeedFlag = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  const originalSessionSourceMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  const { app, baseUrl, auditTaskId } = await createApp();

  try {
    const list = await requestJson<{
      success?: true;
      data?: {
        items?: Array<{ auditTaskId: string }>;
      };
    }>(
      baseUrl,
      '/api/v1/admin/audit-tasks?auditType=company_onboarding&page=1&pageSize=20',
      {
        headers: adminHeaders,
      },
    );
    assert.equal(list.body.data?.items?.some((item) => item.auditTaskId === auditTaskId), true);

    const invalidAuditType = await requestJson<ApiFailure>(
      baseUrl,
      '/api/v1/admin/audit-tasks?auditType=not-a-real-audit-type&page=1&pageSize=20',
      {
        headers: adminHeaders,
      },
    );

    assert.equal(invalidAuditType.status, 400);
    assert.notEqual(invalidAuditType.body.success, true);
    assert.equal(JSON.stringify(invalidAuditType.body).includes('企业入驻审核类型无效'), true);

    const invalidPage = await requestJson<ApiFailure>(
      baseUrl,
      '/api/v1/admin/audit-tasks?auditType=company_onboarding&page=0&pageSize=20',
      {
        headers: adminHeaders,
      },
    );

    assert.equal(invalidPage.status, 400);
    assert.notEqual(invalidPage.body.success, true);
    assert.equal(JSON.stringify(invalidPage.body).includes('企业入驻审核分页参数 page 不合法'), true);

    const invalidLogsPage = await requestJson<ApiFailure>(
      baseUrl,
      `/api/v1/admin/audit-tasks/${auditTaskId}/logs?page=0&pageSize=10`,
      {
        headers: adminHeaders,
      },
    );

    assert.equal(invalidLogsPage.status, 400);
    assert.notEqual(invalidLogsPage.body.success, true);
    assert.equal(JSON.stringify(invalidLogsPage.body).includes('企业入驻审核分页参数 page 不合法'), true);

    const invalidLogsPageSize = await requestJson<ApiFailure>(
      baseUrl,
      `/api/v1/admin/audit-tasks/${auditTaskId}/logs?page=1&pageSize=0`,
      {
        headers: adminHeaders,
      },
    );

    assert.equal(invalidLogsPageSize.status, 400);
    assert.notEqual(invalidLogsPageSize.body.success, true);
    assert.equal(JSON.stringify(invalidLogsPageSize.body).includes('企业入驻审核分页参数 pageSize 不合法'), true);
  } finally {
    await app.close();
    if (originalSeedFlag === undefined) {
      delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
    } else {
      process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = originalSeedFlag;
    }
    if (originalSessionSourceMode === undefined) {
      delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    } else {
      process.env.NUNYI_API_SESSION_SOURCE_MODE = originalSessionSourceMode;
    }
  }
}

void main().then(() => {
  console.log('company onboarding http error contract passed');
});
