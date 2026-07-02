import {
  ApplicationStatus,
  applicationStatusLabelMap,
  AuditStatus,
  AuditType,
  DataScope,
  DeliveryLeadStatus,
  getStatusMeta,
  InterviewStatus,
  interviewStatusLabelMap,
  type CompanyOnboardingAuditTaskDto,
  type DirectApproveCompanyOnboardingRequestDto,
  type PaginatedResponse,
  type PaginationQuery,
  PLATFORM_ROLE_PERMISSION_PRESETS,
  PlatformPermissionCode,
  PlatformRoleCode,
  PermissionCodes,
  RiskLevel,
  SharedErrorCode,
  type CompanyOnboardingAuditLogsDto,
  type JobPostingAuditLogsDto,
  type JobPostingAuditTaskDto,
  type ReviewJobPostingRequestDto,
  type ReviewCompanyOnboardingRequestDto,
  type StatusMeta,
  JobStatus,
} from '../src';

const auditPending: StatusMeta<AuditStatus> = getStatusMeta('audit', AuditStatus.PlatformPending);
const leadWaiting: StatusMeta<DeliveryLeadStatus> = getStatusMeta(
  'lead',
  DeliveryLeadStatus.PendingFollow,
);
const interviewPending: StatusMeta<InterviewStatus> = getStatusMeta(
  'interview',
  InterviewStatus.PendingConfirmation,
);
const rejectedInterviewLabel: string = interviewStatusLabelMap[InterviewStatus.Rejected];

const platformRoles: PlatformRoleCode[] = [
  PlatformRoleCode.PlatformAdmin,
  PlatformRoleCode.ServiceSupervisor,
  PlatformRoleCode.ServiceStaff,
  PlatformRoleCode.Auditor,
];

const overridePermission: PlatformPermissionCode = PlatformPermissionCode.ApplicationOverrideStatus;
const selfScope: DataScope = DataScope.Self;
const auditorPermissions = PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.Auditor];
type AuditorPermission = (typeof auditorPermissions)[number];
type AuditorCanOverride = Extract<
  AuditorPermission,
  PlatformPermissionCode.ApplicationOverrideStatus
>;
const auditorCannotOverride: AuditorCanOverride extends never ? true : never = true;

const query: PaginationQuery = {
  page: 1,
  pageSize: 20,
  keyword: '审核',
};

const response: PaginatedResponse<{ id: string; status: AuditStatus }> = {
  items: [{ id: 'audit-1', status: AuditStatus.PlatformPending }],
  page: query.page,
  pageSize: query.pageSize,
  total: 1,
};

const auditType: AuditType = AuditType.DisabilityCertificate;
const companyOnboardingAuditType: AuditType = AuditType.CompanyOnboarding;
const riskLevel: RiskLevel = RiskLevel.High;
const applicationStatus: ApplicationStatus = ApplicationStatus.SuitablePendingInvite;
const legacyApplicationLabel: string = applicationStatusLabelMap[ApplicationStatus.Submitted];
const legacyJobReadPermission: 'job:read' = PermissionCodes.JobRead;
const platformAuditPermission: PlatformPermissionCode = PermissionCodes.AuditRead;
const companyOnboardingTask: CompanyOnboardingAuditTaskDto = {
  auditTaskId: 'audit-company-1',
  auditType: AuditType.CompanyOnboarding,
  companyId: 'company-1',
  companyName: '暖益科技有限公司',
  companyShortName: '暖益科技',
  unifiedSocialCreditCode: '91330100MA2NUANYI01',
  recruitmentContactName: '企业 HR',
  recruitmentContactMobile: '13800000000',
  landlinePhone: '057112345678',
  status: AuditStatus.PlatformPending,
  submittedAt: '2026-06-29T10:00:00.000Z',
};
const thirdPartyPendingCompanyOnboardingTask: CompanyOnboardingAuditTaskDto = {
  ...companyOnboardingTask,
  auditTaskId: 'audit-company-third-party-1',
  status: AuditStatus.ThirdPartyPending,
};
const reviewRequest: ReviewCompanyOnboardingRequestDto = {
  result: 'rejected',
  rejectReason: '营业执照照片不清晰',
};
const onboardingLogs: CompanyOnboardingAuditLogsDto = {
  profile: {
    adminMobile: '13800000000',
    companyName: '暖益科技有限公司',
    companyShortName: '暖益科技',
    unifiedSocialCreditCode: '91330100MA2NUANYI01',
    landlinePhone: '057112345678',
  },
  logs: [
    { operation: '企业提交审核', time: '2026-06-29T10:00:00.000Z', remark: null },
    { operation: '第三方认证通过', time: '2026-06-29T10:30:00.000Z', remark: null },
    { operation: '平台审核驳回', time: '2026-06-29T11:00:00.000Z', remark: '资料不清晰' },
    { operation: '平台审核通过', time: '2026-06-29T12:00:00.000Z', remark: null },
  ],
  pagination: {
    page: 1,
    pageSize: 10,
    totalItems: 3,
    totalPages: 1,
  },
};
const staleAuditTaskError: SharedErrorCode = SharedErrorCode.StaleAuditTask;
const jobPostingTask: JobPostingAuditTaskDto = {
  auditTaskId: 'audit-job-1',
  auditType: AuditType.JobPosting,
  jobId: 'job-1',
  jobGroupId: 'job-group-1',
  companyId: 'company-1',
  companyName: '暖益科技有限公司',
  title: '客服专员',
  salaryMode: 'range',
  salaryRange: {
    min: 5000,
    max: 8000,
    months: 13,
  },
  salaryMin: 5000,
  salaryMax: 8000,
  salaryMonths: 13,
  status: JobStatus.PendingAudit,
  submittedAt: '2026-06-30T10:00:00.000Z',
  latestUpdatedAt: '2026-06-30T10:00:00.000Z',
};
type JobPostingAuditAdapterFields = Pick<
  JobPostingAuditTaskDto,
  'title' | 'status' | 'salaryMode' | 'latestUpdatedAt' | 'submittedAt'
>;
const jobPostingTaskAdapterFields: JobPostingAuditAdapterFields = {
  title: jobPostingTask.title,
  status: jobPostingTask.status,
  salaryMode: jobPostingTask.salaryMode,
  latestUpdatedAt: jobPostingTask.latestUpdatedAt,
  submittedAt: jobPostingTask.submittedAt,
};
const jobReviewRequest: ReviewJobPostingRequestDto = {
  result: 'rejected',
  rejectReason: '职位描述不完整',
};
const jobPostingLogs: JobPostingAuditLogsDto = {
  profile: {
    jobId: 'job-1',
    jobGroupId: 'job-group-1',
    companyId: 'company-1',
    companyName: '暖益科技有限公司',
    title: '客服专员',
  },
  logs: [
    { operation: '企业提交职位审核', time: '2026-06-30T10:00:00.000Z', remark: null },
    { operation: '平台审核驳回', time: '2026-06-30T11:00:00.000Z', remark: '职位描述不完整' },
  ],
  pagination: {
    page: 1,
    pageSize: 10,
    totalItems: 2,
    totalPages: 1,
  },
};
type JobPostingLogsPaginationAdapterFields = Pick<
  JobPostingAuditLogsDto['pagination'],
  'totalItems' | 'totalPages'
>;
const jobPostingLogsPaginationAdapterFields: JobPostingLogsPaginationAdapterFields = {
  totalItems: jobPostingLogs.pagination.totalItems,
  totalPages: jobPostingLogs.pagination.totalPages,
};
const directApproveInput: DirectApproveCompanyOnboardingRequestDto = {
  source: 'platform_direct_create',
  companyName: '平台代录企业有限公司',
  companyShortName: '平台代录',
  unifiedSocialCreditCode: '91330100MA2DIRECT1',
  legalPersonName: '代录法人',
  companyNature: '民营企业',
  industry: '专业服务',
  registeredAddress: '上海市徐汇区暖益路 1 号',
  accessibilityTags: ['可远程'],
  recruitmentContactName: '代录联系人',
  recruitmentContactMobile: '13900000000',
};

void auditPending;
void leadWaiting;
void interviewPending;
void rejectedInterviewLabel;
void platformRoles;
void overridePermission;
void selfScope;
void auditorPermissions;
void auditorCannotOverride;
void response;
void auditType;
void companyOnboardingAuditType;
void riskLevel;
void applicationStatus;
void legacyApplicationLabel;
void legacyJobReadPermission;
void platformAuditPermission;
void companyOnboardingTask;
void thirdPartyPendingCompanyOnboardingTask;
void reviewRequest;
void onboardingLogs;
void staleAuditTaskError;
void jobPostingTask;
void jobPostingTaskAdapterFields;
void jobReviewRequest;
void jobPostingLogs;
void jobPostingLogsPaginationAdapterFields;
void directApproveInput;
