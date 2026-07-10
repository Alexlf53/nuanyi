import type {
  CompanyOnboardingFormValues,
  CompanyOnboardingUploadRef,
} from './company-onboarding-model';
import { toCompanyOnboardingApiSubmitInput } from './company-onboarding-api-adapter';

const uploadRef: CompanyOnboardingUploadRef = {
  fileId: 'file-1',
  fileName: 'logo.png',
  fileUrl: '/materials/dev/company-1/logo.png',
  mimeType: 'image/png',
  fileSize: 1024,
  uploadToken: 'upload-token-1',
  uploadUrl: '/api/v1/materials/uploads/dev/company-1/logo.png',
};

const companyFormValues: CompanyOnboardingFormValues = {
  companyName: '暖益科技有限公司',
  shortName: '暖益科技',
  creditCode: '91330100MA1234567X',
  companyType: '民营企业',
  industry: '互联网/软件/信息技术',
  legalPersonName: '张三',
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

if (submitInput.logoFile?.fileUrl !== '/materials/dev/company-1/logo.png') {
  throw new Error('Company logo upload should submit prepared fileUrl.');
}

if (submitInput.businessLicenseFile?.fileUrl !== '/materials/dev/company-1/license.pdf') {
  throw new Error('Company license upload should submit prepared fileUrl.');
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

if (submitInputWithoutLogo.logoFile !== undefined) {
  throw new Error('Company profile save should remove logoFile when logoUploaded is false.');
}
