import {
  accessibilityTagOptions,
  CompanyAuthStatus,
  companyIndustryOptions,
  companyNatureOptions,
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  getCompanyAuthStatusMeta,
  hasEnterprisePermission,
  isEnterpriseAdminSession,
  type CompanyOnboardingProfileDto,
  type EnterpriseSession,
  type SubmitCompanyOnboardingRequestDto,
} from '../src';

const adminSession: EnterpriseSession = {
  account: {
    id: 'account-admin',
    name: '企业管理员',
    phone: '13800000000',
  },
  company: {
    id: 'company-1',
    name: '暖益科技有限公司',
    shortName: '暖益科技',
    authStatus: CompanyAuthStatus.Approved,
  },
  roles: [EnterpriseRoleCode.Admin],
  permissions: [EnterprisePermissionCode.DashboardView, EnterprisePermissionCode.RbacManage],
  dataScope: EnterpriseDataScope.Company,
};

const hrSession: EnterpriseSession = {
  ...adminSession,
  roles: [EnterpriseRoleCode.Hr],
  permissions: [EnterprisePermissionCode.DashboardView],
  dataScope: EnterpriseDataScope.Self,
};

const adminIsAdmin: boolean = isEnterpriseAdminSession(adminSession);
const hrCanManageRbac: boolean = hasEnterprisePermission(
  hrSession,
  EnterprisePermissionCode.RbacManage,
);
const approvedMeta = getCompanyAuthStatusMeta(CompanyAuthStatus.Approved);
const rejectedMeta = getCompanyAuthStatusMeta(CompanyAuthStatus.Rejected);

const onboardingInput: SubmitCompanyOnboardingRequestDto = {
  companyName: '暖益科技有限公司',
  companyShortName: '暖益科技',
  unifiedSocialCreditCode: '91330100MA2NUANYI01',
  legalPersonName: '周益明',
  companyNature: companyNatureOptions[0],
  industry: companyIndustryOptions[0],
  registeredAddress: '浙江省杭州市西湖区暖益路 88 号',
  accessibilityTags: [accessibilityTagOptions[0], accessibilityTagOptions[1]],
  recruitmentContactName: '企业 HR',
  recruitmentContactMobile: '13800000000',
  landlinePhone: '057112345678',
  wechatId: 'nuanyi-hr',
  contactEmail: 'hr@nuanyi.example',
  logoFile: {
    fileId: 'file-logo',
    fileName: '企业logo.png',
    fileUrl: 'https://assets.nuanyi.local/company-logo/nuanyi.png',
  },
  businessLicenseFile: {
    fileId: 'file-license',
    fileName: '营业执照.png',
    fileUrl: 'https://assets.nuanyi.local/licenses/nuanyi.png',
  },
};

const onboardingProfile: CompanyOnboardingProfileDto = {
  ...onboardingInput,
  companyId: 'company-1',
  auditTaskId: 'audit-1',
  authStatus: CompanyAuthStatus.PlatformPending,
};

void adminIsAdmin;
void hrCanManageRbac;
void approvedMeta;
void rejectedMeta;
void onboardingProfile;
