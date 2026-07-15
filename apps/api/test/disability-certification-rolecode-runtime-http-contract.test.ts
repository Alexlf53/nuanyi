import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  success?: false;
  error: {
    code: string;
    message: string;
  };
}

interface DisabilityListDto {
  items: Array<{
    auditTaskId: string;
    status: string;
  }>;
  statusCounts: {
    total: number;
  };
}

interface DisabilityReviewDto {
  auditTask: {
    auditTaskId: string;
    status: string;
  };
}

interface DisabilitySubmitDto {
  certification: {
    auditTaskId?: string;
    status: string;
  };
}

async function createApp(mode: 'header' | 'real') {
  if (mode === 'real') {
    assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  }

  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  process.env.NUNYI_API_PERSISTENCE_MODE = 'prisma';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION = '0';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

async function main() {
  const headerRuntime = await createApp('header');
  const writerPhone = `137${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
  const lowPhone = `138${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
  const writerToken = `disability-admin-${randomUUID()}`;
  const lowToken = `disability-staff-${randomUUID()}`;
  const userId = `user-disability-rolecode-${Date.now()}`;
  let auditTaskId = '';

  try {
    const adminHeaders = {
      'content-type': 'application/json',
      'x-admin-session-account-id': 'admin-disability-header',
      'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
    };
    const submitted = await requestJson<ApiSuccess<DisabilitySubmitDto>>(
      headerRuntime.baseUrl,
      '/api/v1/miniapp/disability-certification/submissions',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-miniapp-session-user-id': userId,
        },
        body: JSON.stringify({
          disabilityType: '肢体残疾',
          disabilityLevel: '三级',
          certificateNumber: '330106199001011234',
          certificateValidFrom: '2026-01-01',
          certificateValidTo: '2031-01-01',
          materials: [
            {
              fileName: 'disability-certificate.png',
              fileUrl: 'https://assets.example.com/runtime/disability-certificate.png',
              mimeType: 'image/png',
              fileSize: 1024,
            },
          ],
        }),
      },
    );
    assert.equal(submitted.status, 201, JSON.stringify(submitted.body));
    auditTaskId = submitted.body.data.certification.auditTaskId ?? '';
    assert.ok(auditTaskId, 'expected submitted disability audit task id');

    const createdWriter = await requestJson<ApiSuccess<{ accountId: string }>>(
      headerRuntime.baseUrl,
      '/api/v1/admin/settings/accounts',
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ name: '残疾审核 persisted 管理员', phone: writerPhone, roleId: PlatformRoleCode.PlatformAdmin }),
      },
    );
    assert.equal(createdWriter.status, 201, JSON.stringify(createdWriter.body));

    const createdLow = await requestJson<ApiSuccess<{ accountId: string }>>(
      headerRuntime.baseUrl,
      '/api/v1/admin/settings/accounts',
      {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ name: '残疾审核 persisted 低权限', phone: lowPhone, roleId: PlatformRoleCode.ServiceStaff }),
      },
    );
    assert.equal(createdLow.status, 201, JSON.stringify(createdLow.body));

    await headerRuntime.prisma.authSession.upsert({
      where: { token: writerToken },
      create: {
        token: writerToken,
        surface: 'admin',
        accountId: createdWriter.body.data.accountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
      update: {
        accountId: createdWriter.body.data.accountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
    });
    await headerRuntime.prisma.authSession.upsert({
      where: { token: lowToken },
      create: {
        token: lowToken,
        surface: 'admin',
        accountId: createdLow.body.data.accountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
      update: {
        accountId: createdLow.body.data.accountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
    });
  } finally {
    await headerRuntime.app.close();
  }

  const realRuntime = await createApp('real');
  try {
    const listed = await requestJson<ApiSuccess<DisabilityListDto>>(
      realRuntime.baseUrl,
      '/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20',
      {
        headers: {
          authorization: `Bearer ${writerToken}`,
        },
      },
    );
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    assert.equal(listed.body.data.statusCounts.total >= 1, true);
    const pendingTask = listed.body.data.items.find((item) => item.auditTaskId === auditTaskId);
    assert.ok(pendingTask, 'expected seeded pending disability task');

    const reviewed = await requestJson<ApiSuccess<DisabilityReviewDto>>(
      realRuntime.baseUrl,
      `/api/v1/admin/disability-certification-audit-tasks/${auditTaskId}/reviews`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${writerToken}`,
        },
        body: JSON.stringify({ result: 'approved' }),
      },
    );
    assert.equal(reviewed.status, 201, JSON.stringify(reviewed.body));
    assert.equal(reviewed.body.data.auditTask.status, 'approved');

    const forgedDenied = await requestJson<ApiError>(
      realRuntime.baseUrl,
      '/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20',
      {
        headers: {
          authorization: `Bearer ${lowToken}`,
          'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
        },
      },
    );
    assert.equal(forgedDenied.status, 403, JSON.stringify(forgedDenied.body));
    assert.equal(forgedDenied.body.error.code, 'AUTH_PERMISSION_DENIED');
  } finally {
    await realRuntime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_PERSISTENCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
    delete process.env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION;
  }
}

void main().then(() => {
  console.log('disability certification rolecode runtime http contract passed');
});
