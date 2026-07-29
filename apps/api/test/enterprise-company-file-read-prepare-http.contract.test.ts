import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface FileRead {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  uploadToken?: string;
  uploadUrl?: string;
}

interface FilePreparation {
  fileId: string;
  uploadToken: string;
  uploadUrl: string;
  headers: Record<string, string>;
}

const companyId = 'company-file-read-prepare-http';
const headers = {
  'content-type': 'application/json',
  'x-enterprise-session-company-id': companyId,
  'x-enterprise-session-account-id': 'enterprise-file-read-prepare-http',
  'x-enterprise-session-role-code': 'enterprise_admin',
};

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function main() {
  const previousSessionMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const previousSeedFlag = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  const { app, baseUrl } = await createApp();

  try {
    const prepared = await prepareAndUpload(baseUrl, 'logo.png');
    const saved = await requestJson<ApiSuccess<{ company: { logoFile: FileRead | null } }>>(
      baseUrl,
      '/api/v1/enterprise/company/profile',
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          companyName: '企业文件契约公司',
          companyShortName: '文件契约',
          unifiedSocialCreditCode: '91330106MAFILE2026',
          legalPersonName: '测试法人',
          companyNature: '民营企业',
          companySize: '20-99人',
          industry: '互联网/软件/信息技术',
          registeredAddress: '浙江省杭州市西湖区文件路 1 号',
          accessibilityTags: ['可远程'],
          recruitmentContactName: '测试联系人',
          recruitmentContactMobile: '13800138000',
          logoFilePatch: {
            action: 'replace',
            file: prepared,
            uploadToken: prepared.uploadToken,
          },
          businessLicenseFile: null,
        }),
      },
    );
    assert.equal(saved.status, 200);
    assert.ok(saved.body.data.company.logoFile);
    assert.equal('uploadToken' in saved.body.data.company.logoFile, false);
    assert.equal('uploadUrl' in saved.body.data.company.logoFile, false);

    const read = await requestJson<ApiSuccess<{ company: { logoFile: FileRead | null } }>>(
      baseUrl,
      '/api/v1/enterprise/company/profile',
      { headers },
    );
    assert.equal(read.status, 200);
    assert.equal(read.body.data.company.logoFile?.fileId, prepared.fileId);
    assert.equal(read.body.data.company.logoFile?.fileUrl, `/api/v1/materials/${prepared.fileId}/company`);
    assert.equal('uploadToken' in (read.body.data.company.logoFile ?? {}), false);
    assert.equal('uploadUrl' in (read.body.data.company.logoFile ?? {}), false);

    const nextPrepared = await requestJson<ApiSuccess<FilePreparation>>(
      baseUrl,
      '/api/v1/enterprise/company/files/logo/prepare',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ fileName: 'next-logo.png', mimeType: 'image/png', fileSize: 1024 }),
      },
    );
    assert.equal(nextPrepared.status, 201);
    assert.equal(typeof nextPrepared.body.data.fileId, 'string');
    assert.equal(typeof nextPrepared.body.data.uploadToken, 'string');
    assert.equal(typeof nextPrepared.body.data.uploadUrl, 'string');
    assert.equal(nextPrepared.body.data.headers['x-upload-token'], nextPrepared.body.data.uploadToken);
  } finally {
    await app.close();
    if (previousSessionMode === undefined) {
      delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    } else {
      process.env.NUNYI_API_SESSION_SOURCE_MODE = previousSessionMode;
    }
    if (previousSeedFlag === undefined) {
      delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
    } else {
      process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = previousSeedFlag;
    }
  }
}

async function prepareAndUpload(baseUrl: string, fileName: string): Promise<FileRead & FilePreparation> {
  const prepared = await requestJson<ApiSuccess<FilePreparation & FileRead>>(
    baseUrl,
    '/api/v1/enterprise/company/files/logo/prepare',
    { method: 'POST', headers, body: JSON.stringify({ fileName, mimeType: 'image/png', fileSize: 4 }) },
  );
  assert.equal(prepared.status, 201, JSON.stringify(prepared.body));
  const uploaded = await fetch(`${baseUrl}${prepared.body.data.uploadUrl}`, {
    method: 'POST',
    headers: { 'content-type': 'image/png', 'x-upload-token': prepared.body.data.uploadToken },
    body: Buffer.from([137, 80, 78, 71]),
  });
  assert.equal(uploaded.status, 201);
  return prepared.body.data;
}

void main().then(() => console.log('enterprise company file read/prepare http contract passed'));
