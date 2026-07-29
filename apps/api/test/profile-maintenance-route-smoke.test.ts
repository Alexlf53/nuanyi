import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { PATH_METADATA } from '@nestjs/common/constants';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { MiniappResumeController } from '../src/modules/apps/miniapp/resume/resume.controller';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface JobExpectationProfile {
  expectationId: string;
  expectedPosition: string;
  expectedCities: string[];
  expectedSalary?: string;
  salaryMode?: 'range' | 'negotiable';
  jobSeekingStatus?: string;
}

interface AddressProfile {
  address: string;
  province?: string;
  city?: string;
  district?: string;
  detailAddress?: string;
  longitude: number;
  latitude: number;
}

interface CompanyProfile {
  company: {
    companyShortName: string;
    industry: string;
    registeredAddress: string;
    recruitmentContactName: string;
    recruitmentContactMobile: string;
    logoFile: { fileId: string } | null;
  };
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

function assertMiniappProfileRoutesAreNotEscapedFromResumeController() {
  const prototype = MiniappResumeController.prototype;
  const escapedProfileRoutes = Object.getOwnPropertyNames(prototype)
    .map((methodName) => Reflect.getMetadata(PATH_METADATA, prototype[methodName]) as string | undefined)
    .filter((path): path is string => Boolean(path))
    .filter((path) => path.includes('../profile/'));

  assert.deepEqual(escapedProfileRoutes, []);
}

async function runProfileMaintenanceRouteSmoke() {
  assertMiniappProfileRoutesAreNotEscapedFromResumeController();

  const { app, baseUrl } = await createApp();

  try {
    const headers = { 'content-type': 'application/json', 'x-miniapp-session-user-id': 'user-demo-1' };
    const savedExpectation = await requestJson<ApiSuccess<JobExpectationProfile>>(
      baseUrl,
      '/api/v1/miniapp/profile/job-expectation',
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          expectedPosition: '资料维护客服',
          expectedCities: ['杭州市', '绍兴市'],
          expectedSalary: '6000-8000',
          salaryMode: 'range',
          jobSeekingStatus: 'actively_looking',
        }),
      },
    );
    assert.equal(savedExpectation.status, 200);
    assert.equal(savedExpectation.body.data.expectedPosition, '资料维护客服');
    assert.deepEqual(savedExpectation.body.data.expectedCities, ['杭州市', '绍兴市']);

    const readExpectation = await requestJson<ApiSuccess<JobExpectationProfile>>(
      baseUrl,
      '/api/v1/miniapp/profile/job-expectation',
      { headers },
    );
    assert.equal(readExpectation.status, 200);
    assert.equal(readExpectation.body.data.expectedSalary, '6000-8000');

    const savedAddress = await requestJson<ApiSuccess<AddressProfile>>(
      baseUrl,
      '/api/v1/miniapp/profile/address',
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          province: '浙江省',
          city: '杭州市',
          district: '西湖区',
          detailAddress: '文三路 90 号',
          longitude: 120.111111,
          latitude: 30.222222,
        }),
      },
    );
    assert.equal(savedAddress.status, 200);
    assert.equal(savedAddress.body.data.address, '浙江省杭州市西湖区文三路 90 号');

    const readAddress = await requestJson<ApiSuccess<AddressProfile>>(
      baseUrl,
      '/api/v1/miniapp/profile/address',
      { headers },
    );
    assert.equal(readAddress.status, 200);
    assert.equal(readAddress.body.data.district, '西湖区');

    const enterpriseHeaders = {
      'content-type': 'application/json',
      'x-enterprise-session-company-id': 'company-profile-route-smoke',
      'x-enterprise-session-account-id': '13800138111',
    };
    const logo = await prepareAndUploadCompanyFile(baseUrl, enterpriseHeaders, 'logo.png', 'logo');
    const license = await prepareAndUploadCompanyFile(baseUrl, enterpriseHeaders, 'license.png', 'license');
    const savedCompany = await requestJson<ApiSuccess<CompanyProfile>>(
      baseUrl,
      '/api/v1/enterprise/company/profile',
      {
        method: 'PUT',
        headers: enterpriseHeaders,
        body: JSON.stringify({
          companyName: '暖益路由公司',
          companyShortName: '暖益路由',
          unifiedSocialCreditCode: '91330100ROUTE00001',
          legalPersonName: '梁启明',
          companyNature: '民营企业',
          industry: '互联网/软件/信息技术',
          registeredAddress: '杭州市路由路 88 号',
          accessibilityTags: ['可远程'],
          recruitmentContactName: '企业管理员',
          recruitmentContactMobile: '13800138111',
          logoFilePatch: { action: 'replace', file: fileRef(logo), uploadToken: logo.uploadToken },
          businessLicenseFilePatch: { action: 'replace', file: fileRef(license), uploadToken: license.uploadToken },
        }),
      },
    );
    assert.equal(savedCompany.status, 200);
    assert.equal(savedCompany.body.data.company.companyShortName, '暖益路由');

    const readCompany = await requestJson<ApiSuccess<CompanyProfile>>(
      baseUrl,
      '/api/v1/enterprise/company/profile',
      { headers: enterpriseHeaders },
    );
    assert.equal(readCompany.status, 200);
    assert.equal(readCompany.body.data.company.logoFile?.fileId, 'file-logo-route-smoke');
  } finally {
    await app.close();
  }
}

async function prepareAndUploadCompanyFile(
  baseUrl: string,
  headers: Record<string, string>,
  fileName: string,
  kind: 'logo' | 'license',
) {
  const prepared = await requestJson<ApiSuccess<{ fileId: string; fileName: string; fileUrl: string; mimeType: string; fileSize: number; uploadUrl: string; uploadToken: string }>>(
    baseUrl, `/api/v1/enterprise/company/files/${kind}/prepare`,
    { method: 'POST', headers, body: JSON.stringify({ fileName, mimeType: 'image/png', fileSize: 4 }) },
  );
  assert.equal(prepared.status, 201, JSON.stringify(prepared.body));
  const uploaded = await fetch(`${baseUrl}${prepared.body.data.uploadUrl}`, {
    method: 'POST', headers: { 'content-type': 'image/png', 'x-upload-token': prepared.body.data.uploadToken }, body: Buffer.from([137, 80, 78, 71]),
  });
  assert.equal(uploaded.status, 201);
  return prepared.body.data;
}

function fileRef(file: { fileId: string; fileName: string; fileUrl: string; mimeType: string; fileSize: number }) {
  return { fileId: file.fileId, fileName: file.fileName, fileUrl: file.fileUrl, mimeType: file.mimeType, fileSize: file.fileSize };
}

if (process.argv[1]?.endsWith('profile-maintenance-route-smoke.test.ts')) {
  void runProfileMaintenanceRouteSmoke()
    .then(() => {
      console.log('profile maintenance route smoke passed');
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
