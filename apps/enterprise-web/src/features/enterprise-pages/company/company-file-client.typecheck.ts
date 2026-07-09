import { getCompanyFilePendingMessage } from './company-file-client';
import { toCompanyOnboardingApiSubmitInput } from './company-onboarding-api-adapter';

const submitInput = toCompanyOnboardingApiSubmitInput({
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
  licenseUploaded: true,
  licenseName: 'license.pdf',
}, {
  companyId: 'company-1',
  accountId: 'account-1',
  adminMobile: '13800000000',
});

if (submitInput.logoFile?.fileUrl !== undefined) {
  throw new Error('Company logo upload seam must not fabricate fileUrl before file API lands.');
}

if (submitInput.businessLicenseFile?.fileUrl !== undefined) {
  throw new Error('Company license upload seam must not fabricate fileUrl before file API lands.');
}

if (getCompanyFilePendingMessage() !== '待文件 API 接入') {
  throw new Error('Company file upload pending copy must stay explicit.');
}
