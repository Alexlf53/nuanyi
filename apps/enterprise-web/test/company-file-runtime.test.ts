import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { toCompanyOnboardingApiSubmitInput } from '../src/features/enterprise-pages/company/company-onboarding-api-adapter';

const uploadedFile = {
  fileId: 'file-company-certification',
  fileName: 'license.png',
  fileUrl: '/materials/dev/company-certification/license.png',
  mimeType: 'image/png',
  fileSize: 4,
  uploadToken: 'upload-token-company-certification',
  uploadMethod: 'POST' as const,
  uploadUrl: '/api/v1/materials/uploads/dev/company-certification/license.png',
  headers: { 'x-upload-token': 'upload-token-company-certification' },
};

describe('company certification upload submission', () => {
  it('submits prepared file references with their upload tokens', () => {
    const payload = toCompanyOnboardingApiSubmitInput({
      companyName: '企业文件合同公司',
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
      logoFileName: uploadedFile.fileName,
      logoFileRef: uploadedFile,
      licenseUploaded: true,
      licenseName: uploadedFile.fileName,
      licenseFileRef: uploadedFile,
    }, {
      companyId: 'company-certification',
      accountId: 'account-certification',
      adminMobile: '13800138000',
    });

    const expectedPatch = {
      action: 'replace' as const,
      uploadToken: uploadedFile.uploadToken,
      file: {
        fileId: uploadedFile.fileId,
        fileName: uploadedFile.fileName,
        fileUrl: uploadedFile.fileUrl,
        mimeType: uploadedFile.mimeType,
        fileSize: uploadedFile.fileSize,
      },
    };

    assert.deepEqual(payload.logoFilePatch, expectedPatch);
    assert.deepEqual(payload.businessLicenseFilePatch, expectedPatch);
  });
});
