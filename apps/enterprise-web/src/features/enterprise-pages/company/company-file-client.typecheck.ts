import type {
  CompanyOnboardingFormValues,
  CompanyOnboardingUploadRef,
} from './company-onboarding-model';
import { CompanyAuthStatus } from '@nuanyi/shared-kernel';
import {
  fromCompanyOnboardingApiProfile,
  toCompanyOnboardingApiSubmitInput,
} from './company-onboarding-api-adapter';

const uploadRef: CompanyOnboardingUploadRef = {
  fileId: 'file-1',
  fileName: 'logo.png',
  fileUrl: '/materials/dev/company-1/logo.png',
  mimeType: 'image/png',
  fileSize: 1024,
  uploadToken: 'upload-token-1',
  uploadMethod: 'POST',
  uploadUrl: '/api/v1/materials/uploads/dev/company-1/logo.png',
  headers: { 'x-upload-token': 'upload-token-1' },
  maxFileSizeBytes: 10 * 1024 * 1024,
  allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
};

const preparedUploadRef = {
  ...uploadRef,
  uploadMethod: 'POST' as const,
  headers: { 'x-upload-token': 'upload-token-1' },
};

const companyFormValues: CompanyOnboardingFormValues = {
  companyName: '暖益科技有限公司',
  shortName: '暖益科技',
  creditCode: '91330100MA1234567X',
  companyType: '民营企业',
  companySize: '20-99人',
  industry: '互联网/软件/信息技术',
  legalPersonName: '张三',
  registeredAddress: '浙江省杭州市西湖区古墩路 1 号',
  registeredRegion: ['浙江省', '杭州市', '西湖区'],
  address: '古墩路 1 号',
  recruitmentContact: '李四',
  recruitmentContactPhone: '13800000000',
  landlinePhone: '',
  wechatId: '',
  contactEmail: '',
  accessibilityTags: ['无障碍办公'],
  logoUploaded: true,
  logoFileName: 'logo.png',
  logoFileRef: uploadRef,
  licenseUploaded: true,
  licenseName: 'license.pdf',
  licenseFileRef: {
    ...uploadRef,
    fileId: 'file-2',
    fileName: 'license.pdf',
    fileUrl: '/materials/dev/company-1/license.pdf',
    mimeType: 'application/pdf',
  },
};

const submitInput = toCompanyOnboardingApiSubmitInput(companyFormValues, {
  companyId: 'company-1',
  accountId: 'account-1',
  adminMobile: '13800000000',
});

if (submitInput.logoFilePatch?.action !== 'replace' || submitInput.logoFilePatch.file.fileUrl !== '/materials/dev/company-1/logo.png') {
  throw new Error('Company logo upload should submit a replace patch.');
}

const preparedSubmitInput = toCompanyOnboardingApiSubmitInput({
  ...companyFormValues,
  logoFileRef: preparedUploadRef,
}, {
  companyId: 'company-1',
  accountId: 'account-1',
  adminMobile: '13800000000',
});

if (
  preparedSubmitInput.logoFilePatch?.action !== 'replace'
  || 'uploadToken' in preparedSubmitInput.logoFilePatch.file
  || 'uploadUrl' in preparedSubmitInput.logoFilePatch.file
) {
  throw new Error('Company profile save must only submit the formal file reference.');
}

if (submitInput.businessLicenseFilePatch?.action !== 'replace' || submitInput.businessLicenseFilePatch.file.fileUrl !== '/materials/dev/company-1/license.pdf') {
  throw new Error('Company license upload should submit a replace patch.');
}

if (submitInput.companySize !== '20-99人') {
  throw new Error('Company profile save must submit the selected company size.');
}

const companySizeFromApi = fromCompanyOnboardingApiProfile({
  authStatus: CompanyAuthStatus.Rejected,
  companyName: '暖益科技有限公司',
  companyShortName: '暖益科技',
  unifiedSocialCreditCode: '91330100MA1234567X',
  legalPersonName: '张三',
  companyNature: '民营企业',
  companySize: '20-99人',
  industry: '互联网/软件/信息技术',
  registeredAddress: '浙江省杭州市西湖区古墩路 1 号',
  accessibilityTags: [],
  recruitmentContactName: '李四',
  recruitmentContactMobile: '13800000000',
});

if (companySizeFromApi.formValues.companySize !== '20-99人') {
  throw new Error('Company profile must preserve company size returned by the API.');
}

const uploadedFilesFromApi = fromCompanyOnboardingApiProfile({
  authStatus: CompanyAuthStatus.Approved,
  companyName: '暖益科技有限公司',
  companyShortName: '暖益科技',
  unifiedSocialCreditCode: '91330100MA1234567X',
  legalPersonName: '张三',
  companyNature: '民营企业',
  industry: '互联网/软件/信息技术',
  registeredAddress: '浙江省杭州市西湖区古墩路 1 号',
  accessibilityTags: [],
  recruitmentContactName: '李四',
  recruitmentContactMobile: '13800000000',
  logoFile: uploadRef,
  businessLicenseFile: {
    ...uploadRef,
    fileId: 'file-2',
    fileName: 'license.png',
    fileUrl: '/materials/dev/company-1/license.png',
  },
});

if (
  uploadedFilesFromApi.formValues.logoFileRef?.fileUrl !== '/materials/dev/company-1/logo.png'
  || uploadedFilesFromApi.formValues.licenseFileRef?.fileUrl !== '/materials/dev/company-1/license.png'
) {
  throw new Error('Company profile file URLs must flow from the API into current form values.');
}

const submitInputWithoutLogo = toCompanyOnboardingApiSubmitInput({
  ...companyFormValues,
  logoUploaded: false,
  logoFileName: undefined,
  logoFileRef: undefined,
}, {
  companyId: 'company-1',
  accountId: 'account-1',
  adminMobile: '13800000000',
});

if (submitInputWithoutLogo.logoFilePatch !== undefined) {
  throw new Error('Company profile save without previous file should not submit a logo patch.');
}

const submitInputAfterLogoClear = toCompanyOnboardingApiSubmitInput({
  ...companyFormValues,
  logoUploaded: false,
  logoFileName: undefined,
  logoFileRef: undefined,
}, {
  companyId: 'company-1',
  accountId: 'account-1',
  adminMobile: '13800000000',
}, companyFormValues);

if (submitInputAfterLogoClear.logoFilePatch?.action !== 'clear') {
  throw new Error('Company profile save should submit a clear logo patch.');
}

const submitInputWithoutChanges = toCompanyOnboardingApiSubmitInput(companyFormValues, {
  companyId: 'company-1',
  accountId: 'account-1',
  adminMobile: '13800000000',
}, companyFormValues);

if (submitInputWithoutChanges.logoFilePatch !== undefined || submitInputWithoutChanges.businessLicenseFilePatch !== undefined) {
  throw new Error('Company profile save without file changes should not submit file patches.');
}
