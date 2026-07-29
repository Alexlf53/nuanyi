import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';

import { AppModule } from '../../api/src/app.module';
import { HeaderSessionAdapter } from '../../api/src/modules/foundation/auth/session-adapter';

const pngBytes = new Uint8Array([137, 80, 78, 71]);

let app: INestApplication;
let apiBaseUrl: string;
const previousApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
const previousSessionMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
const previousSeedMode = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;

before(async () => {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  app = await NestFactory.create(AppModule, { logger: false });
  const headerSessionAdapter = new HeaderSessionAdapter();
  app.use((request: { headers: Record<string, string | string[] | undefined>; requestContext?: unknown }, _response: unknown, next: () => void) => {
    const readHeader = (name: string) => {
      const value = request.headers[name];
      return Array.isArray(value) ? value[0] : value;
    };
    request.requestContext = headerSessionAdapter.resolveEnterprise({
      companyId: readHeader('x-enterprise-session-company-id'),
      accountId: readHeader('x-enterprise-session-account-id'),
    })?.requestContext;
    next();
  });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  apiBaseUrl = await app.getUrl();
  process.env.NEXT_PUBLIC_API_BASE_URL = apiBaseUrl;
});

after(async () => {
  await app.close();
  if (previousSessionMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousSessionMode;
  if (previousSeedMode === undefined) delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  else process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = previousSeedMode;
  if (previousApiBaseUrl === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
  else process.env.NEXT_PUBLIC_API_BASE_URL = previousApiBaseUrl;
});

describe('company certification binary upload runtime', () => {
  it('uploads logo and license bytes before submitting their prepared file references', async () => {
    const {
      prepareCompanyLicenseUpload,
      prepareCompanyLogoUpload,
      uploadPreparedCompanyFile,
    } = await import('../src/features/enterprise-pages/company/company-file-client');
    const {
      saveCompanyProfile,
      toCompanyOnboardingApiSubmitInput,
    } = await import('../src/features/enterprise-pages/company/company-onboarding-api-adapter');
    const sessionContext = {
      companyId: 'enterprise-company-file-runtime',
      accountId: 'enterprise-company-file-runtime-account',
      adminMobile: '13800000000',
    };

    const logo = await prepareCompanyLogoUpload({ fileName: 'logo.png', mimeType: 'image/png', fileSize: pngBytes.length }, sessionContext);
    const license = await prepareCompanyLicenseUpload({ fileName: 'license.png', mimeType: 'image/png', fileSize: pngBytes.length }, sessionContext);
    await uploadPreparedCompanyFile(logo, new File([pngBytes], 'logo.png', { type: 'image/png' }));
    await uploadPreparedCompanyFile(license, new File([pngBytes], 'license.png', { type: 'image/png' }));

    const profile = await saveCompanyProfile(toCompanyOnboardingApiSubmitInput({
      companyName: '企业文件运行合同公司',
      shortName: '文件合同',
      creditCode: '91330106MAFILE2026',
      companyType: '民营企业',
      companySize: '20-99人',
      industry: '互联网/软件/信息技术',
      legalPersonName: '测试法人',
      registeredAddress: '浙江省杭州市西湖区文件路1号',
      registeredRegion: ['浙江省', '杭州市', '西湖区'],
      address: '文件路1号',
      recruitmentContact: '测试联系人',
      recruitmentContactPhone: '13800138000',
      landlinePhone: '',
      wechatId: '',
      contactEmail: '',
      accessibilityTags: [],
      logoUploaded: true,
      logoFileName: logo.fileName,
      logoFileRef: logo,
      licenseUploaded: true,
      licenseName: license.fileName,
      licenseFileRef: license,
    }, sessionContext), sessionContext);

    assert.equal(profile.formValues.logoFileRef?.fileId, logo.fileId);
    assert.equal(profile.formValues.licenseFileRef?.fileId, license.fileId);
  });
});
