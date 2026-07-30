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
  type DisabilityCertificationAuditActionResultDto,
  type DisabilityCertificationAuditDetailDto,
  type DisabilityCertificationAuditListResponseDto,
  type DisabilityCertificationAuditListItemDto,
  type DisabilityCertificationAuditLogsDto,
  type DisabilityCertificationAuditQueryDto,
  type DisabilityCertificationAuditStatus,
  type MiniappDisabilityCertificationCurrentDto,
  type MiniappDisabilityCertificationErrorCode,
  type MiniappDisabilityCertificationStatus,
  type MiniappDisabilityCertificationUploadPreparationDto,
  type MiniappDisabilityCertificationSubmissionResultDto,
  miniappDisabilityCertificationStatusMetaMap,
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
  type ReviewDisabilityCertificationAuditRequestDto,
  type ReviewJobPostingRequestDto,
  type ReviewCompanyOnboardingRequestDto,
  type SubmitMiniappDisabilityCertificationRequestDto,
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
const disabilityPendingStatus: DisabilityCertificationAuditStatus = AuditStatus.PlatformPending;
const riskLevel: RiskLevel = RiskLevel.High;
const applicationStatus: ApplicationStatus = ApplicationStatus.Viewed;
const legacyApplicationLabel: string = applicationStatusLabelMap[ApplicationStatus.Submitted];
const legacyJobReadPermission: 'job:read' = PermissionCodes.JobRead;
const platformAuditPermission: PlatformPermissionCode = PermissionCodes.AuditRead;
const platformAuditReviewPermission: PlatformPermissionCode = PermissionCodes.AuditReview;
const disabilityCertificationTask: DisabilityCertificationAuditListItemDto = {
  auditTaskId: 'audit-disability-1',
  auditType: AuditType.DisabilityCertificate,
  applicationId: 'disability-certification-1',
  userId: 'user-1',
  applicant: {
    userId: 'user-1',
    name: '林小暖',
    mobileMasked: '138****5678',
    realName: '林小暖',
  },
  disabilityType: '肢体残疾',
  disabilityLevel: '三级',
  certificateNumberMasked: '3301********1234',
  status: AuditStatus.PlatformPending,
  submittedAt: '2026-07-03T10:00:00.000Z',
  latestUpdatedAt: '2026-07-03T10:00:00.000Z',
  riskResult: null,
  materialCount: 1,
  materials: [
    {
      fileId: 'material-1',
      fileName: 'disability-certificate.png',
      mimeType: 'image/png',
      fileSize: 1024,
      uploadedAt: '2026-07-03T09:59:00.000Z',
    },
  ],
};
const disabilityCertificationDetail: DisabilityCertificationAuditDetailDto = {
  ...disabilityCertificationTask,
  certificateValidFrom: '2026-01-01',
  certificateValidTo: '2031-01-01',
  statusHistory: [
    {
      historyId: 'history-1',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      operatorId: 'user-1',
      remark: '用户提交残疾证审核',
      createdAt: '2026-07-03T10:00:00.000Z',
      action: 'submit',
      actorId: 'user-1',
      actorType: 'miniapp_user',
      reason: null,
      source: 'miniapp',
    },
  ],
};
const disabilityCertificationQuery: DisabilityCertificationAuditQueryDto = {
  keyword: '林小暖',
  status: AuditStatus.PlatformPending,
  disabilityType: '肢体残疾',
  disabilityLevel: '三级',
  page: 1,
  pageSize: 20,
};
const disabilityCertificationList: DisabilityCertificationAuditListResponseDto = {
  items: [disabilityCertificationTask],
  pagination: {
    page: 1,
    pageSize: 20,
    totalItems: 1,
    totalPages: 1,
  },
  statusCounts: {
    total: 1,
    [AuditStatus.PlatformPending]: 1,
    [AuditStatus.Approved]: 0,
    [AuditStatus.Rejected]: 0,
  },
};
const reviewDisabilityCertificationRequest: ReviewDisabilityCertificationAuditRequestDto = {
  result: 'rejected',
  rejectReason: '证件照片不清晰',
};
const disabilityCertificationActionResult: DisabilityCertificationAuditActionResultDto = {
  auditTask: disabilityCertificationDetail,
};
const disabilityCertificationLogs: DisabilityCertificationAuditLogsDto = {
  auditTaskId: disabilityCertificationDetail.auditTaskId,
  applicant: disabilityCertificationDetail.applicant,
  logs: [
    {
      logId: 'log-1',
      operation: '用户提交残疾证审核',
      operatorId: 'user-1',
      remark: null,
      createdAt: '2026-07-03T10:00:00.000Z',
      action: 'submit',
      actorId: 'user-1',
      actorType: 'miniapp_user',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending,
      reason: null,
      source: 'miniapp',
    },
    {
      logId: 'log-2',
      operation: '平台审核驳回',
      operatorId: 'admin-1',
      remark: '证件照片不清晰',
      createdAt: '2026-07-03T11:00:00.000Z',
      action: 'reject',
      actorId: 'admin-1',
      actorType: 'platform_admin',
      fromStatus: AuditStatus.PlatformPending,
      toStatus: AuditStatus.Rejected,
      reason: '证件照片不清晰',
      source: 'admin',
    },
  ],
  pagination: {
    page: 1,
    pageSize: 10,
    totalItems: 2,
    totalPages: 1,
  },
};
const miniappDisabilityNotSubmittedStatus: MiniappDisabilityCertificationStatus = 'not_submitted';
const miniappDisabilityNotSubmittedLabel: '未提交' =
  miniappDisabilityCertificationStatusMetaMap.not_submitted.label;
const miniappDisabilityCurrent: MiniappDisabilityCertificationCurrentDto = {
  status: AuditStatus.PlatformPending,
  statusMeta: {
    value: AuditStatus.PlatformPending,
    label: '待审核',
    tone: 'warning',
    isTerminal: false,
    description: '残疾证认证已提交，等待平台审核。',
  },
  canResubmit: false,
  resubmitMessage: null,
  auditTaskId: disabilityCertificationDetail.auditTaskId,
  applicationId: disabilityCertificationDetail.applicationId,
  disabilityType: disabilityCertificationDetail.disabilityType,
  disabilityLevel: disabilityCertificationDetail.disabilityLevel,
  certificateNumberMasked: disabilityCertificationDetail.certificateNumberMasked,
  certificateValidFrom: disabilityCertificationDetail.certificateValidFrom,
  certificateValidTo: disabilityCertificationDetail.certificateValidTo,
  materials: [{
    materialId: 'material-1',
    fileName: 'disability-certificate.png',
    mimeType: 'image/png',
    fileSize: 1024,
    uploadedAt: '2026-07-03T09:59:00.000Z',
  }],
  submittedAt: disabilityCertificationDetail.submittedAt,
  reviewedAt: null,
  rejectReason: null,
  latestUpdatedAt: disabilityCertificationDetail.latestUpdatedAt,
  statusHistory: disabilityCertificationDetail.statusHistory,
};
const submitMiniappDisabilityCertification: SubmitMiniappDisabilityCertificationRequestDto = {
  disabilityType: '肢体残疾',
  disabilityLevel: '三级',
  certificateNumber: '330106199001011234',
  certificateValidFrom: '2026-01-01',
  certificateValidTo: '2031-01-01',
  materials: [
    {
      materialType: 'certificate_front',
      fileName: 'disability-certificate.png',
      fileUrl: 'https://assets.example.com/uploaded/disability-certificate.png',
      mimeType: 'image/png',
      fileSize: 1024,
    },
  ],
};
const miniappDisabilitySubmission: MiniappDisabilityCertificationSubmissionResultDto = {
  certification: miniappDisabilityCurrent,
};
const miniappDisabilityUploadPreparation: MiniappDisabilityCertificationUploadPreparationDto = {
  mode: 'dev',
  fileId: 'file-user-1-1800000000000',
  fileName: 'disability-certificate.png',
  fileUrl: '/materials/dev/user-1/disability-certificate.png',
  mimeType: 'image/png',
  fileSize: 1024,
  uploadToken: 'ef12773e-586b-4a83-bf1a-1e9db37d28e4',
  uploadMethod: 'POST',
  uploadUrl: '/api/v1/materials/uploads/dev/user-1/disability-certificate.png',
  expiresAt: '2026-07-05T10:15:00.000Z',
  headers: {
    'x-upload-mode': 'dev',
  },
  maxFileSizeBytes: 10 * 1024 * 1024,
  allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
  note: '开发态上传准备口仅用于前端接线。',
};
const miniappDisabilityErrorCode: MiniappDisabilityCertificationErrorCode =
  'DISABILITY_CERTIFICATION_INVALID_MATERIAL';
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
void disabilityPendingStatus;
void riskLevel;
void applicationStatus;
void legacyApplicationLabel;
void legacyJobReadPermission;
void platformAuditPermission;
void platformAuditReviewPermission;
void disabilityCertificationTask;
void disabilityCertificationDetail;
void disabilityCertificationQuery;
void reviewDisabilityCertificationRequest;
void disabilityCertificationActionResult;
void disabilityCertificationLogs;
void miniappDisabilityNotSubmittedStatus;
void miniappDisabilityNotSubmittedLabel;
void miniappDisabilityCurrent;
void submitMiniappDisabilityCertification;
void miniappDisabilitySubmission;
void miniappDisabilityErrorCode;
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
