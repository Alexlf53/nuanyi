import {
  accessibilityTagOptions,
  CompanyAuthStatus,
  type CompanyIndustry,
  type CompanyIndustryListDto,
  type CompanyNature,
  companyIndustryOptions,
  companyNatureOptions,
  EnterpriseDataScope,
  type EnterpriseTalentKeywordSearchQueryDto,
  type EnterpriseTalentKeywordSearchResponseDto,
  type EnterpriseCandidateByJobQueryDto,
  type EnterpriseCandidateByJobListResponseDto,
  type EnterpriseCandidateByJobDetailDto,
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
const companyIndustryList: CompanyIndustryListDto = {
  items: [{ value: companyIndustry, label: companyIndustry }],
};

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

const talentKeywordSearchQuery: EnterpriseTalentKeywordSearchQueryDto = {
  workYears: ['3-5年'],
  education: ['本科'],
  schools: ['浙大'],
  majors: ['计算机'],
  disabilityTypes: ['肢体'],
  disabilityLevels: ['二级'],
  skills: ['TypeScript', 'Java'],
  companies: ['暖益科技'],
  salaryMin: '9000',
  salaryMax: 11000,
  sort: 'updated_at',
  page: 101,
  pageSize: '100',
};

const talentKeywordSearchResponse: EnterpriseTalentKeywordSearchResponseDto = {
  items: [
    {
      candidateId: 'candidate-1',
      candidateName: '张双技',
      highestEducation: '本科',
      workYears: '3-5年',
      expectedSalary: '9000-11500',
      matchScore: 5,
      updatedAt: '2026-07-22T10:00:00.000Z',
    },
  ],
  pagination: {
    page: talentKeywordSearchQuery.page as number,
    pageSize: 100,
    totalItems: 1,
    totalPages: 1,
  },
};

const candidateByJobQuery: EnterpriseCandidateByJobQueryDto = {
  keyword: '客服',
  jobIds: ['job-1', 'job-2'],
  sort: 'match',
  page: 2,
  pageSize: '20',
};

const candidateByJobResponse: EnterpriseCandidateByJobListResponseDto = {
  items: [
    {
      candidateId: 'candidate-1',
      candidateName: '张双技',
      expectedPosition: '售后客服专员',
      matchScore: 2,
      matchType: 'exact_leaf',
      updatedAt: '2026-07-23T10:00:00.000Z',
    },
  ],
  pagination: {
    page: 2,
    pageSize: 20,
    totalItems: 1,
    totalPages: 1,
  },
  jobOptions: [
    {
      jobId: 'job-1',
      title: '客服专员',
      jobCatalogLeafId: 'catalog-customer-specialist',
      jobCatalogLevel1Name: '客户服务',
      jobCatalogLevel2Name: '售后服务',
      standardJobCode: 'OCC-CS-001',
      standardJobName: '售后客服专员',
      updatedAt: '2026-07-23T10:00:00.000Z',
    },
  ],
  selectedJobIds: ['job-1', 'job-2'],
  activeSort: 'match',
};

const candidateByJobDetail: EnterpriseCandidateByJobDetailDto = {
  candidateId: 'candidate-1',
  accessibilityTags: [],
  skills: [],
  educationSummary: [],
  workSummary: [],
  matchingJobs: [{ jobId: 'job-1', title: '客服专员', matchType: 'exact_leaf' }],
};

void adminIsAdmin;
void hrCanManageRbac;
void approvedMeta;
void rejectedMeta;
void companyIndustryList;
void onboardingProfile;
void jobPosting;
void negotiableJobPostingInput;
void enterpriseJobAdapterFields;
void talentKeywordSearchQuery;
void talentKeywordSearchResponse;
void candidateByJobQuery;
void candidateByJobResponse;
void candidateByJobDetail;
