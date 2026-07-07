import {
  accessibilityTagOptions,
  CompanyAuthStatus,
  type CompanyIndustry,
  type CompanyNature,
  companyIndustryOptions,
  companyNatureOptions,
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  getCompanyAuthStatusMeta,
  hasEnterprisePermission,
  isEnterpriseAdminSession,
  JobStatus,
  type CompanyOnboardingProfileDto,
  type EnterpriseSession,
  type JobPostingDto,
  type SubmitJobPostingRequestDto,
  type SubmitCompanyOnboardingRequestDto,
} from '../src';

const companyNature: CompanyNature = companyNatureOptions[0];
const companyIndustry: CompanyIndustry = companyIndustryOptions[0];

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
  companyNature,
  industry: companyIndustry,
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

const jobPostingInput: SubmitJobPostingRequestDto = {
  title: '客服专员',
  salaryMode: 'range',
  salaryRange: {
    min: 5000,
    max: 8000,
    months: 13,
  },
  headcount: 3,
  experienceRequirement: '不限',
  educationRequirement: '大专',
  tags: ['客服'],
  accessibilityTags: [accessibilityTagOptions[0]],
  description: '负责线上客户咨询和回访。',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  address: '暖益路 88 号',
  latitude: 30.123456,
  longitude: 120.123456,
};
const negotiableJobPostingInput: SubmitJobPostingRequestDto = {
  ...jobPostingInput,
  title: '面议客服专员',
  salaryMode: 'negotiable',
  salaryRange: null,
  salaryMin: null,
  salaryMax: null,
};
const jobPosting: JobPostingDto = {
  ...jobPostingInput,
  salaryMin: 5000,
  salaryMax: 8000,
  salaryMonths: 13,
  jobId: 'job-1',
  jobGroupId: 'job-group-1',
  companyId: 'company-1',
  companyName: '暖益科技有限公司',
  status: JobStatus.PendingAudit,
  createdAt: '2026-06-30T10:00:00.000Z',
  updatedAt: '2026-06-30T10:00:00.000Z',
  submittedAt: '2026-06-30T10:00:00.000Z',
};
type EnterpriseJobAdapterFields = Pick<
  JobPostingDto,
  | 'title'
  | 'status'
  | 'description'
  | 'address'
  | 'latitude'
  | 'longitude'
  | 'companyName'
  | 'updatedAt'
>;
const enterpriseJobAdapterFields: EnterpriseJobAdapterFields = {
  title: jobPosting.title,
  status: jobPosting.status,
  description: jobPosting.description,
  address: jobPosting.address,
  latitude: jobPosting.latitude,
  longitude: jobPosting.longitude,
  companyName: jobPosting.companyName,
  updatedAt: jobPosting.updatedAt,
};

void adminIsAdmin;
void hrCanManageRbac;
void approvedMeta;
void rejectedMeta;
void onboardingProfile;
void jobPosting;
void negotiableJobPostingInput;
void enterpriseJobAdapterFields;
