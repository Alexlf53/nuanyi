import {
  EnterpriseDataScope,
  EnterprisePermissionCode,
  EnterpriseRoleCode,
} from '../permissions';
import {
  CompanyIndustry,
  CompanyNature,
  CompanySize,
  PublicJobCompanyNature,
  PublicJobDisabilityLevel,
  PublicJobDisabilityType,
  PublicJobSalaryRange,
  ResumeEducation,
  ResumeGender,
  ResumeWorkYears,
} from '../enums';
import {
  ApplicationStatus,
  AuditStatus,
  AuditType,
  CompanyAuthStatus,
  DeliveryLeadStatus,
  InterviewStatus,
  JobStatus,
  RiskAction,
  RiskDispositionConclusion,
  RiskLevel,
  RiskObjectType,
  RiskScenario,
  RiskStatus,
} from '../status';

export {
  companyIndustryOptions,
  companyNatureOptions,
  companySizeOptions,
  publicJobCompanyNatureOptions,
  publicJobDisabilityLevelOptions,
  publicJobDisabilityTypeOptions,
  publicJobSalaryRangeOptions,
} from '../enums';
export { standardJobCatalogItems } from '../enums';
export type {
  StandardJobCatalogItemDto,
  StandardJobCatalogListDto,
  StandardJobCatalogQueryDto,
} from '../enums';

export interface CompanyIndustryOptionDto {
  value: CompanyIndustry;
  label: string;
}

export interface CompanyIndustryListDto {
  items: CompanyIndustryOptionDto[];
}

export * from './system-config';
export * from './administrative-division';
export * from './admin-rbac';
export {
  companyMemberTierOptions,
  disabledMemberTierOptions,
} from './member-tier';
export type {
  CompanyMemberTierCode,
  CompanyMemberTierDto,
  DisabledMemberTierCode,
  MemberTierOptionDto,
  MemberTierOptionsResponseDto,
} from './member-tier';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type MarketingContactLeadIdentityDto = 'enterprise' | 'jobseeker';
export type MarketingContactLeadRegistrationSurfaceDto =
  | 'enterprise'
  | 'miniapp';

export interface CreateMarketingContactLeadResponseDto {
  leadId: string;
  leadType: MarketingContactLeadIdentityDto;
  registrationSurface: MarketingContactLeadRegistrationSurfaceDto;
}

export const miniappSmsLoginRegistrationOptions = [
  'registered',
  'existing',
] as const;

export type MiniappSmsLoginRegistration =
  (typeof miniappSmsLoginRegistrationOptions)[number];

export interface MiniappSmsLoginResponseDto {
  token: string;
  surface: 'miniapp';
  accountId: string;
  userId: string;
  mustChangePassword: boolean;
  roles: string[];
  permissions: string[];
  registration: MiniappSmsLoginRegistration;
}

export interface RiskRecordDto {
  riskId: string;
  objectType: RiskObjectType;
  objectId: string;
  scenario: RiskScenario;
  level: RiskLevel;
  status: RiskStatus;
  action?: RiskAction;
  reason?: string;
  dispositionConclusion?: RiskDispositionConclusion;
  dispositionNote?: string;
  dispositionByAccountId?: string;
  disposedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RiskRuleDto {
  ruleId: string;
  code: string;
  name: string;
  objectType: RiskObjectType;
  scenario: RiskScenario;
  level: RiskLevel;
  action?: RiskAction;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum SharedErrorCode {
  StaleAuditTask = 'STALE_AUDIT_TASK',
}

export enum AuthPasswordLoginErrorCode {
  AccountNotFound = 'ACCOUNT_NOT_FOUND',
  AccountDisabled = 'ACCOUNT_DISABLED',
  InvalidPassword = 'INVALID_PASSWORD',
}

export type SortDirection = 'asc' | 'desc';

export interface DateRangeQuery {
  startDate?: string;
  endDate?: string;
}

export interface PaginationQuery {
  page: number;
  pageSize: number;
  keyword?: string;
  sortBy?: string;
  sortDirection?: SortDirection;
}

export interface EnterpriseRbacRoleDto {
  roleId: string;
  roleName: string;
  memberCount: number;
  menuScopeLabel: string;
  dataScopeLabel: string;
  statusLabel: string;
  roleStatus: 'active' | 'disabled';
  permissionCodes: EnterprisePermissionCode[];
  updatedAtLabel: string;
  isSystemPreset: boolean;
}

export type EnterpriseRbacAccountStatus = 'active' | 'disabled';

export interface EnterpriseRbacListQueryDto {
  keyword?: string;
  page?: string | number;
  pageSize?: string | number;
}

export interface EnterpriseRbacAccountListQueryDto extends EnterpriseRbacListQueryDto {
  status?: EnterpriseRbacAccountStatus;
}

export interface EnterpriseAccountNameUpdateRequestDto {
  name: string;
}

export interface EnterpriseAccountNameUpdateResponseDto {
  accountId: string;
  name: string;
}

export interface EnterpriseAccountStatusUpdateRequestDto {
  status: EnterpriseRbacAccountStatus;
}

export interface EnterpriseAccountStatusUpdateResponseDto {
  accountId: string;
  status: EnterpriseRbacAccountStatus;
}

export interface EnterpriseAccountRoleDto {
  roleId: string;
  roleName: string;
  roleStatus: EnterpriseRbacAccountStatus;
  protected: boolean;
  scopeLabel: string;
}

export interface EnterpriseAccountDto {
  accountId: string;
  name: string;
  phone: string;
  roles: EnterpriseAccountRoleDto[];
  roleName: string;
  scopeLabel: string;
  status: EnterpriseRbacAccountStatus;
  statusLabel: string;
  lastActiveAtLabel: string;
}

export interface EnterpriseAccountListDto {
  items: EnterpriseAccountDto[];
  pagination: PageMetaDto;
}

export const publicJobSortOptions = [
  'latest',
  'nearby',
  'recommended',
] as const;
export type PublicJobSort = (typeof publicJobSortOptions)[number];

export const jobCatalogRelevanceLevels = [
  'exact_leaf',
  'title_match',
  'same_level_2',
  'same_level_1',
  'unrelated',
] as const;

export type JobCatalogRelevanceLevel = (typeof jobCatalogRelevanceLevels)[number];

export const publicJobRecommendationReasonCodes = [
  'EXPECTED_JOB_EXACT_LEAF',
  'EXPECTED_JOB_TITLE_MATCH',
  'EXPECTED_JOB_SAME_LEVEL_2',
  'EXPECTED_JOB_SAME_LEVEL_1',
  'EXPECTED_CITY_EXACT',
  'EXPECTED_CITY_PROVINCE',
  'EXPERIENCE_MATCH',
  'EXPERIENCE_OPEN',
  'EDUCATION_MATCH',
  'EDUCATION_OPEN',
  'ACCESSIBILITY_ALL',
  'ACCESSIBILITY_PARTIAL',
  'RECENTLY_PUBLISHED',
] as const;

export type PublicJobRecommendationReasonCode =
  (typeof publicJobRecommendationReasonCodes)[number];

export interface PublicJobRecommendationReasonDto {
  code: PublicJobRecommendationReasonCode;
  label: string;
}

export interface PublicJobSearchQueryDto {
  page: number;
  pageSize: number;
  sort?: PublicJobSort;
  keyword?: string;
  city?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
  salaryRange?: PublicJobSalaryRange;
  companyNature?: PublicJobCompanyNature;
  companySize?: CompanySize;
  disabilityType?: PublicJobDisabilityType;
  disabilityLevel?: PublicJobDisabilityLevel;
}

export interface MiniappJobPostingDto {
  jobId: string;
  title: string;
  standardJobName?: string;
  companyId: string;
  companyName: string;
  companyCertified?: boolean;
  companyLogoUrl?: string;
  logoReadUrl?: string;
  logoThumbnail128Url?: string;
  logoThumbnail256Url?: string;
  companyScale?: string;
  companyIndustry?: string;
  salaryMode: JobSalaryMode;
  salaryRange?: JobSalaryRangeDto | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryMonths?: number | null;
  headcount: number;
  experienceRequirement: string;
  educationRequirement: string;
  tags: string[];
  accessibilityTags: string[];
  benefits: string[];
  description: string;
  workTime?: string | null;
  distanceText?: string;
  companyDescription?: string | null;
  province: string;
  city: string;
  district?: string;
  address: string;
  latitude: number;
  longitude: number;
  coordinateSystem?: CoordinateSystem;
  status: Extract<JobStatus, JobStatus.Published>;
  publishedAt: string;
  updatedAt: string;
  recommendationRelevance?: JobCatalogRelevanceLevel;
  recommendationReasons?: PublicJobRecommendationReasonDto[];
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  page: number;
  pageSize: number;
  total: number;
}

export const accessibilityTagOptions = [
  '可远程',
  '无障碍办公',
  '接受听障',
  '弹性通勤',
  '读屏软件友好',
] as const;

export type AccessibilityTag = (typeof accessibilityTagOptions)[number];

export interface FileReadDto {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  createdAt?: string;
  thumbnail128Url?: string;
  thumbnail256Url?: string;
}

/** @deprecated Use FileReadDto for API read responses. */
export type FileAssetDto = FileReadDto;

export interface CompanyAlbumItemDto {
  albumItemId: string;
  fileId: string;
  fileName: string;
  readUrl: string;
  mimeType: string;
  fileSize: number;
  sortOrder: number;
  createdAt: string;
}

export interface CompanyAlbumListDto {
  items: CompanyAlbumItemDto[];
}

export interface PublicCompanyAlbumItemDto {
  albumItemId: string;
  readUrl: string;
  mimeType: string;
  fileSize: number;
  sortOrder: number;
}

export type PublicCompanyStaticMapDto =
  | {
      status: 'ready';
      readUrl: string;
      width: number;
      height: number;
      mimeType: 'image/png';
    }
  | {
      status: 'unavailable';
      reason: 'COMPANY_LOCATION_MISSING';
    };

export interface PublicCompanyDetailContentDto {
  companyId: string;
  logoFileId?: string;
  logoReadUrl?: string;
  logoThumbnail128Url?: string;
  logoThumbnail256Url?: string;
  address: string;
  workSchedule: CompanyWorkScheduleDto | null;
  benefitCodes: CompanyBenefitCode[];
  introduction: CompanyIntroductionDto | null;
  talentDevelopment: CompanyTalentDevelopmentDto | null;
  albumItems: PublicCompanyAlbumItemDto[];
  staticMap: PublicCompanyStaticMapDto;
}

export interface CompanyAlbumDisplayMetaDto {
  maxItems: number;
  maxFileSizeBytes: number;
  allowedMimeTypes: readonly string[];
}

export interface EnterpriseCompanyCertificationFileUploadMetaDto {
  maxFileSizeBytes: number;
  allowedMimeTypes: readonly string[];
}

export interface PrepareCompanyAlbumUploadRequestDto {
  fileName: string;
  mimeType: string;
  fileSize: number;
}

export interface PrepareCompanyAlbumUploadResultDto {
  mode: 'dev';
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  uploadToken: string;
  uploadMethod: 'POST';
  uploadUrl: string;
  expiresAt: string;
  headers: Record<string, string>;
  maxFileSizeBytes: number;
  allowedMimeTypes: string[];
  note: string;
}

export interface CommitCompanyAlbumUploadRequestDto {
  uploadToken: string;
  fileId: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

export interface CompanyAlbumDeleteResultDto {
  albumItemId: string;
}

export interface CompanyAlbumReorderRequestDto {
  albumItemIds: string[];
}

export type FileAssetPatchDto =
  | { action: 'clear' }
  | { action: 'replace'; file: FileAssetDto };

export interface CompanyOnboardingProfileDto {
  companyId: string;
  auditTaskId?: string;
  authStatus: CompanyAuthStatus;
  companyName: string;
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: CompanyNature;
  companySize?: CompanySize;
  industry: CompanyIndustry;
  registeredAddress: string;
  accessibilityTags: AccessibilityTag[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  wechatId?: string;
  contactEmail?: string;
  logoFile?: FileAssetDto;
  businessLicenseFile?: FileAssetDto;
  submittedAt?: string;
  reviewedAt?: string;
  rejectReason?: string;
  rejectedFields?: Array<keyof CompanyOnboardingProfileDto>;
}

export type SubmitCompanyOnboardingRequestDto = Omit<
  CompanyOnboardingProfileDto,
  | 'companyId'
  | 'auditTaskId'
  | 'authStatus'
  | 'submittedAt'
  | 'reviewedAt'
  | 'rejectReason'
  | 'rejectedFields'
> & { companyShortName?: string | null };

export interface CompanyOnboardingQuery {
  keyword?: string;
  status?: CompanyAuthStatus;
  startDate?: string;
  endDate?: string;
  page: number;
  pageSize: number;
}

export type AdminCompanyOnboardingAuditStatusDto =
  | 'third_party_pending'
  | 'third_party_failed'
  | 'platform_pending'
  | 'approved'
  | 'rejected';

export interface AdminCompanyOnboardingAuditListQueryDto {
  keyword?: string;
  status?: AdminCompanyOnboardingAuditStatusDto;
  dateFrom?: string;
  dateTo?: string;
  page?: string;
  pageSize?: string;
}

export type AdminCompanyOnboardingAuditStatusCountsDto = Record<
  AdminCompanyOnboardingAuditStatusDto,
  number
>;

export interface CompanyOnboardingAuditTaskDto {
  auditTaskId: string;
  auditType: AuditType.CompanyOnboarding;
  companyId: string;
  companyName: string;
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  status: Extract<
    AuditStatus,
    | AuditStatus.ThirdPartyPending
    | AuditStatus.ThirdPartyFailed
    | AuditStatus.PlatformPending
    | AuditStatus.RiskReview
    | AuditStatus.Approved
    | AuditStatus.Rejected
  >;
  submittedAt: string;
  reviewedAt?: string;
  reviewerId?: string;
  riskResult?: string;
  rejectReason?: string;
}

export type CompanyOnboardingLogOperation =
  | '企业提交审核'
  | '第三方认证通过'
  | '第三方认证失败'
  | '平台审核通过'
  | '平台审核驳回';

export interface CompanyOnboardingAuditLogEntryDto {
  operation: CompanyOnboardingLogOperation;
  time: string;
  remark?: string | null;
}

export interface CompanyOnboardingAuditLogsDto {
  profile: Pick<
    CompanyOnboardingProfileDto,
    | 'companyName'
    | 'companyShortName'
    | 'unifiedSocialCreditCode'
    | 'landlinePhone'
  > & {
    adminMobile: string;
  };
  logs: CompanyOnboardingAuditLogEntryDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export type ReviewCompanyOnboardingResult = 'approved' | 'rejected';

export interface ReviewCompanyOnboardingRequestDto {
  result: ReviewCompanyOnboardingResult;
  rejectReason?: string;
}

export interface DirectApproveCompanyOnboardingRequestDto extends SubmitCompanyOnboardingRequestDto {
  source: 'platform_direct_create';
}

export type DisabilityCertificationAuditStatus = Extract<
  AuditStatus,
  AuditStatus.PlatformPending | AuditStatus.Approved | AuditStatus.Rejected
>;

export type MiniappDisabilityCertificationStatus =
  | 'not_submitted'
  | DisabilityCertificationAuditStatus;

export type DisabilityCertificationAuditActionCode = 'approve' | 'reject';

export interface DisabilityCertificationMaterialDto {
  fileId: string;
  materialType?: DisabilityCertificationMaterialType;
  fileName: string;
  mimeType?: string;
  fileSize?: number;
  uploadedAt: string;
  thumbnail128Url?: string;
  thumbnail256Url?: string;
}

export interface DisabilityCertificationAuditMaterialDto {
  fileId: string;
  materialType?: DisabilityCertificationMaterialType;
  fileName: string;
  mimeType?: string;
  fileSize?: number;
  uploadedAt: string;
}

export const disabilityCertificationMaterialTypeOptions = [
  'certificate_front',
  'certificate_back',
  'supplementary',
] as const;

export type DisabilityCertificationMaterialType =
  (typeof disabilityCertificationMaterialTypeOptions)[number];

export interface DisabilityCertificationApplicantDto {
  userId: string;
  name: string;
  mobileMasked: string;
  mobile?: string;
  realName?: string;
}

export interface DisabilityCertificationAuditStatusHistoryDto {
  historyId: string;
  fromStatus?: DisabilityCertificationAuditStatus | null;
  toStatus: DisabilityCertificationAuditStatus;
  operatorId?: string | null;
  remark?: string | null;
  createdAt: string;
  action?: DisabilityCertificationAuditActionCode | 'submit';
  actorId?: string | null;
  actorType?: 'miniapp_user' | 'platform_admin' | 'system';
  reason?: string | null;
  source?: 'miniapp' | 'admin' | 'system';
}

export type DisabilityCertificationAuditLogOperation =
  | '用户提交残疾证审核'
  | '平台审核通过'
  | '平台审核驳回';

export interface DisabilityCertificationAuditLogEntryDto {
  logId: string;
  operation: DisabilityCertificationAuditLogOperation;
  operatorId?: string | null;
  remark?: string | null;
  createdAt: string;
  action?: DisabilityCertificationAuditActionCode | 'submit';
  actorId?: string | null;
  actorType?: 'miniapp_user' | 'platform_admin' | 'system';
  fromStatus?: DisabilityCertificationAuditStatus | null;
  toStatus?: DisabilityCertificationAuditStatus;
  reason?: string | null;
  source?: 'miniapp' | 'admin' | 'system';
}

export interface DisabilityCertificationAuditListItemDto {
  auditTaskId: string;
  auditType: AuditType.DisabilityCertificate;
  applicationId: string;
  userId: string;
  applicant: DisabilityCertificationApplicantDto;
  disabilityType: string;
  disabilityLevel?: string;
  certificateNumberMasked: string;
  status: DisabilityCertificationAuditStatus;
  submittedAt: string;
  latestUpdatedAt: string;
  reviewedAt?: string | null;
  reviewerId?: string | null;
  rejectReason?: string | null;
  riskResult?: string | null;
  materialCount: number;
  materials: DisabilityCertificationAuditMaterialDto[];
}

export interface DisabilityCertificationAuditDetailDto extends DisabilityCertificationAuditListItemDto {
  certificateValidFrom?: string | null;
  certificateValidTo?: string | null;
  statusHistory: DisabilityCertificationAuditStatusHistoryDto[];
}

export interface DisabilityCertificationAuditQueryDto {
  keyword?: string;
  status?: DisabilityCertificationAuditStatus | string;
  disabilityType?: string;
  disabilityLevel?: string;
  submittedFrom?: string;
  submittedTo?: string;
  page?: number | string;
  pageSize?: number | string;
}

export interface DisabilityCertificationAuditStatusCountsDto {
  total: number;
  [AuditStatus.PlatformPending]: number;
  [AuditStatus.Approved]: number;
  [AuditStatus.Rejected]: number;
}

export interface AdminDisabilityCertificationAuditBatchApproveRequestDto {
  taskIds: string[];
}

export interface AdminDisabilityCertificationAuditBatchApproveItemDto {
  taskId: string;
  success: boolean;
  error?: {
    code: string;
    message: string;
  };
}

export interface AdminDisabilityCertificationAuditBatchApproveResponseDto {
  items: AdminDisabilityCertificationAuditBatchApproveItemDto[];
}

export interface DisabilityCertificationAuditListResponseDto {
  items: DisabilityCertificationAuditListItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  statusCounts: DisabilityCertificationAuditStatusCountsDto;
}

export interface ReviewDisabilityCertificationAuditRequestDto {
  result: 'approved' | 'rejected';
  rejectReason?: string;
}

export interface DisabilityCertificationAuditActionResultDto {
  auditTask: DisabilityCertificationAuditDetailDto;
}

export interface DisabilityCertificationAuditLogsDto {
  auditTaskId: string;
  applicant: DisabilityCertificationApplicantDto;
  logs: DisabilityCertificationAuditLogEntryDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface MiniappDisabilityCertificationStatusMetaDto {
  value: MiniappDisabilityCertificationStatus;
  label: string;
  tone: 'default' | 'info' | 'success' | 'warning' | 'danger' | 'muted';
  isTerminal: boolean;
  description: string;
}

export const miniappDisabilityCertificationStatusMetaMap = {
  not_submitted: {
    value: 'not_submitted',
    label: '未提交',
    tone: 'muted',
    isTerminal: false,
    description: '尚未提交残疾证认证材料。',
  },
  [AuditStatus.PlatformPending]: {
    value: AuditStatus.PlatformPending,
    label: '待审核',
    tone: 'warning',
    isTerminal: false,
    description: '残疾证认证已提交，等待平台审核。',
  },
  [AuditStatus.Approved]: {
    value: AuditStatus.Approved,
    label: '审核通过',
    tone: 'success',
    isTerminal: true,
    description: '残疾证认证已通过。',
  },
  [AuditStatus.Rejected]: {
    value: AuditStatus.Rejected,
    label: '审核驳回',
    tone: 'danger',
    isTerminal: true,
    description: '残疾证认证被驳回，可按原因修改后重新提交。',
  },
} as const satisfies Record<
  MiniappDisabilityCertificationStatus,
  MiniappDisabilityCertificationStatusMetaDto
>;

export interface MiniappDisabilityCertificationCurrentDto {
  status: MiniappDisabilityCertificationStatus;
  statusMeta: MiniappDisabilityCertificationStatusMetaDto;
  canResubmit: boolean;
  resubmitMessage?: string | null;
  auditTaskId?: string | null;
  applicationId?: string | null;
  disabilityType?: string | null;
  disabilityLevel?: string | null;
  certificateNumberMasked?: string | null;
  certificateValidFrom?: string | null;
  certificateValidTo?: string | null;
  materials: DisabilityCertificationMaterialDto[];
  submittedAt?: string | null;
  reviewedAt?: string | null;
  rejectReason?: string | null;
  latestUpdatedAt?: string | null;
  statusHistory: DisabilityCertificationAuditStatusHistoryDto[];
}

export function getMiniappDisabilityCertificationStatusMeta(status: string): MiniappDisabilityCertificationStatusMetaDto | undefined {
  switch (status) {
    case 'not_submitted': return miniappDisabilityCertificationStatusMetaMap.not_submitted;
    case AuditStatus.PlatformPending: return miniappDisabilityCertificationStatusMetaMap[AuditStatus.PlatformPending];
    case AuditStatus.Approved: return miniappDisabilityCertificationStatusMetaMap[AuditStatus.Approved];
    case AuditStatus.Rejected: return miniappDisabilityCertificationStatusMetaMap[AuditStatus.Rejected];
    default: return undefined;
  }
}

export interface SubmitMiniappDisabilityCertificationRequestDto {
  disabilityType: string;
  disabilityLevel?: string;
  certificateNumber?: string;
  certificateValidFrom?: string | null;
  certificateValidTo?: string | null;
}

export interface PrepareMiniappDisabilityCertificationUploadRequestDto {
  materialType: DisabilityCertificationMaterialType;
  fileName: string;
  mimeType?: string;
  fileSize?: number;
}

export interface FileUploadPreparationDto {
  mode: 'dev';
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  uploadToken: string;
  uploadMethod: 'POST';
  uploadUrl: string;
  expiresAt: string;
  headers: Record<string, string>;
  maxFileSizeBytes: number;
  allowedMimeTypes: string[];
  note: string;
}

export const miniappImageUploadMimeTypes = [
  'image/jpeg',
  'image/png',
] as const;

export type MiniappImageUploadMimeType =
  (typeof miniappImageUploadMimeTypes)[number];

export const miniappImageUploadMaxFileSizeBytes = 10 * 1024 * 1024;

export const miniappDisabilitySupplementaryUploadMimeTypes = [
  ...miniappImageUploadMimeTypes,
  'application/pdf',
] as const;

export const materialUploadErrorCodes = {
  FileSizeExceeded: 'MATERIAL_UPLOAD_FILE_SIZE_EXCEEDED',
  FileTypeInvalid: 'MATERIAL_UPLOAD_FILE_TYPE_INVALID',
  FileTypeMismatch: 'MATERIAL_UPLOAD_FILE_TYPE_MISMATCH',
} as const;

export type MaterialUploadErrorCode =
  (typeof materialUploadErrorCodes)[keyof typeof materialUploadErrorCodes];

export type DevMaterialUploadPreparationDto = FileUploadPreparationDto;

export type MiniappDisabilityCertificationUploadPreparationDto =
  DevMaterialUploadPreparationDto;

export interface CommitMiniappDisabilityCertificationMaterialUploadRequestDto extends PrepareMiniappDisabilityCertificationUploadRequestDto {
  fileId: string;
  uploadToken: string;
  replaceFileId?: string;
}

export interface MiniappDisabilityCertificationSubmissionResultDto {
  certification: MiniappDisabilityCertificationCurrentDto;
}

export type MiniappDisabilityCertificationErrorCode =
  | 'DISABILITY_CERTIFICATION_MISSING_REQUIRED_FIELD'
  | 'DISABILITY_CERTIFICATION_INVALID_MATERIAL'
  | 'DISABILITY_CERTIFICATION_SUBMISSION_CONFLICT';

export type JobSalaryMode = 'range' | 'negotiable';

export interface JobCatalogLeafDto {
  id: string;
  name: string;
}

export interface JobCatalogLevel2Dto {
  name: string;
  leaves: JobCatalogLeafDto[];
}

export interface JobCatalogLevel1Dto {
  name: string;
  categories: JobCatalogLevel2Dto[];
}

export interface JobCatalogTreeDto {
  categories: JobCatalogLevel1Dto[];
}

export interface JobCatalogLeafSearchItemDto extends JobCatalogLeafDto {
  level1Name: string;
  level2Name: string;
}

export interface JobCatalogLeafSearchDto {
  items: JobCatalogLeafSearchItemDto[];
}

export interface JobSalaryRangeDto {
  min: number;
  max: number;
  months: number;
}

export type CoordinateSystem = 'BD-09';

export const DEFAULT_COORDINATE_SYSTEM: CoordinateSystem = 'BD-09';

export interface AddressCoordinateDto {
  address: string;
  longitude: number;
  latitude: number;
  coordinateSystem: CoordinateSystem;
}

export interface EnterpriseJobAddressDto {
  id: string;
  label: string;
  province: string;
  city: string;
  district: string;
  address: string;
  isRegisteredAddress: boolean;
}

export interface EnterpriseJobAddressListDto {
  items: EnterpriseJobAddressDto[];
}

export interface SaveEnterpriseJobAddressRequestDto {
  label: string;
  regionPath: string[];
  address: string;
}

export const JOB_SALARY_MONTHS_MIN = 12;
export const JOB_SALARY_MONTHS_MAX = 24;
export const JOB_SALARY_MONTHS_DEFAULT = 12;

export const JOB_DESCRIPTION_MAX_LENGTH = 5000;

export interface BaseJobPostingRequestDto {
  title: string;
  jobCatalogLeafId?: string;
  standardJobCode?: string;
  standardJobName?: string;
  headcount: number;
  experienceRequirement: string;
  educationRequirement: string;
  disabilityType?: string;
  disabilityLevel?: string;
  tags?: string[];
  accessibilityTags?: AccessibilityTag[];
  description: string;
  workTime?: string;
  benefits?: string[];
  province: string;
  city: string;
  district?: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface SubmitRangeJobPostingRequestDto extends BaseJobPostingRequestDto {
  salaryMode: 'range';
  salaryRange: JobSalaryRangeDto;
  salaryMin?: number;
  salaryMax?: number;
  salaryMonths?: number;
}

export interface SubmitNegotiableJobPostingRequestDto extends BaseJobPostingRequestDto {
  salaryMode: 'negotiable';
  salaryRange?: null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryMonths?: number | null;
}

export type SubmitJobPostingRequestDto =
  | SubmitRangeJobPostingRequestDto
  | SubmitNegotiableJobPostingRequestDto;

export interface JobPostingDto extends BaseJobPostingRequestDto {
  coordinateSystem?: CoordinateSystem;
  salaryMode: JobSalaryMode;
  salaryRange?: JobSalaryRangeDto | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryMonths?: number | null;
  jobId: string;
  jobGroupId: string;
  companyId: string;
  companyName: string;
  publisherAccountId?: string;
  status: JobStatus;
  rejectReason?: string | null;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  reviewedAt?: string;
  publishedAt?: string;
  offlineAt?: string;
}

export interface EnterpriseJobPostingListQueryDto {
  keyword?: string;
  status?: JobStatus;
  statusGroup?: EnterpriseJobPostingStatusGroup;
  page?: string;
  pageSize?: string;
}

export const enterpriseJobPostingStatusGroupOptions = [
  'pending_submission',
  'pending_review',
  'pending_publish',
  'published',
] as const;

export type EnterpriseJobPostingStatusGroup =
  (typeof enterpriseJobPostingStatusGroupOptions)[number];

export const enterpriseJobPostingStatusGroupStatuses = {
  pending_submission: [JobStatus.Draft, JobStatus.AuditRejected],
  pending_review: [JobStatus.PendingAudit],
  pending_publish: [JobStatus.Approved, JobStatus.Offline],
  published: [JobStatus.Published],
} as const satisfies Record<
  EnterpriseJobPostingStatusGroup,
  readonly JobStatus[]
>;

export type EnterpriseJobPostingStatusCountsDto = Record<JobStatus, number>;

export interface EnterpriseJobPostingListDto {
  items: JobPostingDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  statusCounts: EnterpriseJobPostingStatusCountsDto;
}

export interface EnterpriseJobBatchPublishRequestDto {
  jobIds: string[];
}

export interface EnterpriseJobBatchPublishItemDto {
  jobId: string;
  success: boolean;
  error?: {
    code: string;
    message: string;
  };
}

export interface EnterpriseJobBatchPublishResponseDto {
  items: EnterpriseJobBatchPublishItemDto[];
}

export interface AdminJobPostingAuditBatchApproveRequestDto {
  taskIds: string[];
}

export interface AdminJobPostingAuditBatchApproveItemDto {
  taskId: string;
  success: boolean;
  error?: {
    code: string;
    message: string;
  };
}

export interface AdminJobPostingAuditBatchApproveResponseDto {
  items: AdminJobPostingAuditBatchApproveItemDto[];
}

export interface JobPostingAuditTaskDto {
  auditTaskId: string;
  auditType: AuditType.JobPosting;
  jobId: string;
  jobGroupId: string;
  companyId: string;
  companyName: string;
  title: string;
  standardJobCode?: string;
  standardJobName?: string;
  salaryMode: JobSalaryMode;
  salaryRange?: JobSalaryRangeDto | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryMonths?: number | null;
  status: Extract<
    JobStatus,
    JobStatus.PendingAudit | JobStatus.AuditRejected | JobStatus.Approved
  >;
  submittedAt: string;
  latestUpdatedAt: string;
  reviewedAt?: string;
  reviewerId?: string;
  rejectReason?: string | null;
}

export interface JobPostingAuditStatusCountsDto {
  total: number;
  pending_audit: number;
  approved: number;
  audit_rejected: number;
}

export interface JobPostingAuditTaskListDto {
  items: JobPostingAuditTaskDto[];
  pagination: PageMetaDto;
  statusCounts: JobPostingAuditStatusCountsDto;
}

export type JobPostingReviewResult = 'approved' | 'rejected';

export interface ReviewJobPostingRequestDto {
  result: JobPostingReviewResult;
  rejectReason?: string;
}

export type JobPostingLogOperation =
  | '企业保存职位草稿'
  | '企业提交职位审核'
  | '平台审核通过'
  | '平台审核驳回'
  | '企业上架职位'
  | '企业下架职位';

export interface JobPostingAuditLogEntryDto {
  operation: JobPostingLogOperation;
  time: string;
  remark?: string | null;
}

export interface JobPostingAuditLogsDto {
  profile: Pick<
    JobPostingDto,
    'jobId' | 'jobGroupId' | 'companyId' | 'companyName' | 'title'
  >;
  logs: JobPostingAuditLogEntryDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface PageMetaDto {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PageResponseDto<TItem> {
  items: TItem[];
  pagination: PageMetaDto;
}

export interface ResumeCompletionDto {
  score: number;
  missingItems: string[];
}

export interface ResumeBasicInfoDto {
  name?: string;
  mobile?: string;
  mobileMasked?: string;
  wechat?: string;
  gender?: ResumeGender;
  birthMonth?: string;
  highestEducation?: ResumeEducation;
  workYears?: ResumeWorkYears;
}

export interface ResumeDisabilityInfoDto {
  disabilityType?: string;
  disabilityLevel?: string;
  disabilityAuthStatus?: string;
}

export interface ResumeJobExpectationDto {
  expectationId: string;
  /** @deprecated Historical read compatibility only. */
  title: string;
  standardJobCode?: string;
  standardJobName?: string;
  provinceCode?: string;
  provinceName?: string;
  cityCode?: string;
  cityName?: string;
  salaryMin?: number;
  salaryMax?: number;
  /** @deprecated Historical read compatibility only. */
  cities: string[];
  /** @deprecated Historical read compatibility only. */
  salaryExpectation?: string;
  industries?: string[];
}

export const MINIAPP_JOB_EXPECTATION_MAX_ITEMS = 3;

export interface MiniappJobExpectationWriteDto {
  jobCatalogLeafId: string;
  provinceCode: string;
  provinceName: string;
  cityCode: string;
  cityName: string;
  salaryMin: number;
  salaryMax: number;
  industries?: string[];
}

/** Persistence-only compatibility shape. Do not expose as miniapp HTTP input. */
export interface MiniappJobExpectationPersistenceWriteDto extends MiniappJobExpectationWriteDto {
  title: string;
  standardJobName: string;
  cities: string[];
  jobCatalogLevel1Name: string;
  jobCatalogLevel2Name: string;
}

export interface MiniappJobExpectationDto {
  expectationId: string;
  jobCatalogLeafId: string;
  jobCatalogLeafName: string;
  jobCatalogPath: [string, string, string];
  provinceCode: string;
  provinceName: string;
  cityCode: string;
  cityName: string;
  salaryMin: number;
  salaryMax: number;
  industries?: string[];
  isCurrent: boolean;
  createdAt: string;
}

export interface MiniappJobExpectationsDto {
  items: MiniappJobExpectationDto[];
}

export interface ResumeExperienceSummaryDto {
  educationExperiences: ResumeEducationExperienceDto[];
  workExperiences: ResumeWorkExperienceDto[];
  skills: string[];
}

export interface ResumeEducationExperienceDto {
  school: string;
  degree?: ResumeEducation;
  major?: string;
  startMonth?: string;
  endMonth?: string;
}

export interface ResumeWorkExperienceDto {
  company: string;
  title: string;
  description?: string;
  performance?: string;
  startMonth?: string;
  endMonth?: string | null;
  isCurrent?: boolean;
}

export type SaveResumeEducationExperienceDto = {
  school: string;
  degree: '高中';
  major?: string;
  startMonth: string;
  endMonth: string;
} | {
  school: string;
  degree: Exclude<ResumeEducation, '高中'>;
  major: string;
  startMonth: string;
  endMonth: string;
};

export interface SaveResumeWorkExperienceDto {
  company: string;
  title: string;
  description: string;
  performance?: string;
  startMonth: string;
  endMonth?: string | null;
  isCurrent: boolean;
}

export interface ResumeAttachmentReadDto {
  attachmentId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  downloadUrl?: string;
}

export type ResumeAttachmentViewDto = ResumeAttachmentReadDto;

export interface MiniappStationMessageDto {
  messageId: string;
  userId: string;
  type: 'delivery_progress' | 'interview' | 'system';
  title: string;
  summary: string;
  relatedType: string;
  relatedId: string;
  readAt?: string;
  createdAt: string;
}

export interface MiniappStationMessagePageQueryDto {
  page?: string;
  pageSize?: string;
}

export interface MiniappStationMessagePageDto {
  items: MiniappStationMessageDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export type AdminMarketingContactLeadStatusDto =
  | DeliveryLeadStatus.PendingAssignment
  | DeliveryLeadStatus.PendingFollow
  | DeliveryLeadStatus.Following
  | DeliveryLeadStatus.Completed;

export interface AdminMarketingContactLeadListQueryDto {
  identity?: 'enterprise' | 'jobseeker';
  status?: AdminMarketingContactLeadStatusDto;
  keyword?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: string;
  pageSize?: string;
}

export type AdminMarketingContactLeadStatusCountsDto = Record<
  AdminMarketingContactLeadStatusDto,
  number
>;

export interface PrepareMiniappResumeAttachmentUploadRequestDto {
  fileName: string;
  fileType: string;
  fileSize: number;
}

export interface CommitMiniappResumeAttachmentUploadRequestDto extends PrepareMiniappResumeAttachmentUploadRequestDto {
  uploadToken: string;
  fileId: string;
}

export interface PrepareMiniappProfileAvatarUploadRequestDto {
  fileName: string;
  mimeType: string;
  fileSize: number;
}

export interface CommitMiniappProfileAvatarUploadRequestDto extends PrepareMiniappProfileAvatarUploadRequestDto {
  uploadToken: string;
  fileId: string;
}

export interface MiniappProfileAvatarDto {
  fileId: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  readUrl: string;
  thumbnail128Url?: string;
  thumbnail256Url?: string;
}

export interface MiniappResumeDto {
  resumeId: string;
  userId: string;
  avatar: MiniappProfileAvatarDto | null;
  basicInfo: ResumeBasicInfoDto;
  disabilityInfo: ResumeDisabilityInfoDto;
  jobExpectations: ResumeJobExpectationDto[];
  experienceSummary: ResumeExperienceSummaryDto;
  personalAdvantage?: string;
  accessibilityTags: string[];
  attachments: ResumeAttachmentViewDto[];
  completion: ResumeCompletionDto;
  /** @deprecated Use completion.score. Kept for existing adapters during MVP wiring. */
  completenessScore: number;
  /** @deprecated Use completion.missingItems. Kept for existing adapters during MVP wiring. */
  missingRequiredFields: string[];
  updatedAt: string;
}

export interface SaveMiniappResumeRequestDto {
  basicInfo?: ResumeBasicInfoDto;
  disabilityInfo?: ResumeDisabilityInfoDto;
  jobExpectations?: ResumeJobExpectationDto[];
  educationExperiences?: SaveResumeEducationExperienceDto[];
  workExperiences?: SaveResumeWorkExperienceDto[];
  personalAdvantage?: string;
  skills?: string[];
  accessibilityTags?: string[];
}

export type MiniappApplicationPrecheckBlockReason =
  | 'job_not_found'
  | 'job_not_published'
  | 'realname_required'
  | 'disability_certification_required'
  | 'resume_incomplete'
  | 'duplicate_application';

export interface MiniappApplicationCreateRequestDto {
  jobId: string;
}

export type MiniappApplicationPrecheckRequestDto =
  MiniappApplicationCreateRequestDto;

export interface MiniappApplicationPrecheckResultDto {
  canApply: boolean;
  jobId: string;
  jobTitle?: string;
  companyId?: string;
  companyName?: string;
  resumeId: string;
  resumeCompletion: ResumeCompletionDto;
  blockReasons: MiniappApplicationPrecheckBlockReason[];
  existingApplicationId?: string;
}

export interface MiniappApplicationJobSnapshotDto {
  jobId: string;
  title: string;
  standardJobName?: string;
  companyId: string;
  companyName: string;
  salaryMode: 'range' | 'negotiable';
  salaryMin?: number;
  salaryMax?: number;
  salaryMonths?: number;
  headcount: number;
  experienceRequirement: string;
  educationRequirement: string;
  tags: string[];
  accessibilityTags: string[];
  benefits: string[];
  description: string;
  workTime?: string;
  province: string;
  city: string;
  district?: string;
  address: string;
  latitude: number;
  longitude: number;
  coordinateSystem: CoordinateSystem;
  publishedAt: string;
  updatedAt: string;
}

export interface MiniappApplicationCreateResultDto {
  applicationId: string;
  leadId: string;
  status: ApplicationStatus.Submitted;
  leadStatus: DeliveryLeadStatus.PendingAssignment;
  submittedAt: string;
  job: MiniappApplicationJobSnapshotDto;
  company: {
    companyId: string;
    companyName: string;
  };
  resumeSnapshot: {
    resumeSnapshotId: string;
    resumeId: string;
    completion: ResumeCompletionDto;
  };
}

export interface EnterpriseApplicationQueryDto {
  keyword?: string;
  candidateName?: string;
  jobTitle?: string;
  status?: ApplicationStatus | string;
  experience?: string;
  resumeExperience?: ResumeWorkYears | string;
  education?: string;
  resumeEducation?: ResumeEducation | string;
  page?: number | string;
  pageSize?: number | string;
}

export interface MiniappRecordDateQueryDto extends DateRangeQuery {
  page?: number | string;
  pageSize?: number | string;
}

export const enterpriseApplicationActionCodes = [
  'mark_viewed',
  'mark_not_suitable',
  'cancel',
  'invite_interview',
] as const;

export type EnterpriseApplicationActionCode =
  (typeof enterpriseApplicationActionCodes)[number];

export interface EnterpriseApplicationAvailableActionDto {
  action: EnterpriseApplicationActionCode;
  enabled: boolean;
  disabledReason?: string;
}

export function isEnterpriseApplicationActionAvailable(
  status: ApplicationStatus,
  action: EnterpriseApplicationActionCode,
): boolean {
  if (status === ApplicationStatus.Submitted) {
    return action === 'mark_viewed' || action === 'cancel';
  }

  if (status === ApplicationStatus.Viewed) {
    return action === 'mark_not_suitable' || action === 'invite_interview';
  }

  return false;
}

export function getEnterpriseApplicationActionDisabledReason(
  status: ApplicationStatus,
  action: EnterpriseApplicationActionCode,
): string {
  if (action === 'mark_viewed') {
    return '仅待查看投递可标记为已查看';
  }

  if (status === ApplicationStatus.NotSuitable) {
    return '简历已标记为不合适';
  }

  if (status === ApplicationStatus.Cancelled) {
    return '简历已取消';
  }

  if (status === ApplicationStatus.InterviewInvited) {
    return '已邀约面试';
  }

  if (action === 'invite_interview') {
    return '仅已查看投递可邀约面试';
  }

  return '当前状态不可执行该动作';
}

export function getEnterpriseApplicationAvailableActions(
  status: ApplicationStatus,
): EnterpriseApplicationAvailableActionDto[] {
  const actionCodes = status === ApplicationStatus.Viewed
    ? ['mark_not_suitable', 'invite_interview'] as const
    : enterpriseApplicationActionCodes;

  return actionCodes.map((action) => {
    const enabled = isEnterpriseApplicationActionAvailable(status, action);

    return {
      action,
      enabled,
      disabledReason: enabled
        ? undefined
        : getEnterpriseApplicationActionDisabledReason(status, action),
    };
  });
}

export interface MarkEnterpriseApplicationNotSuitableRequestDto {
  reason?: string;
  remark?: string;
}

export interface MarkEnterpriseApplicationViewedRequestDto {
  remark?: string;
}

export interface CancelEnterpriseApplicationRequestDto {
  reason?: string;
  remark?: string;
}

export type EnterpriseInterviewMethod = 'online' | 'onsite' | 'phone';

export interface InviteEnterpriseApplicationInterviewRequestDto {
  interviewTime?: string;
  interviewMethod?: EnterpriseInterviewMethod;
  interviewLink?: string;
  interviewLocation?: string;
  contactName?: string;
  contactMobile?: string;
  remark?: string;
}

export const interviewTransitionTargets = {
  [InterviewStatus.PendingConfirmation]: [
    InterviewStatus.Accepted,
    InterviewStatus.Rejected,
    InterviewStatus.Cancelled,
  ],
  [InterviewStatus.Accepted]: [
    InterviewStatus.Cancelled,
    InterviewStatus.Passed,
    InterviewStatus.NotPassed,
  ],
  [InterviewStatus.Rejected]: [],
  [InterviewStatus.Cancelled]: [],
  [InterviewStatus.Passed]: [],
  [InterviewStatus.NotPassed]: [],
} as const satisfies Record<InterviewStatus, readonly InterviewStatus[]>;

export type InterviewTransitionTarget<TStatus extends InterviewStatus> =
  (typeof interviewTransitionTargets)[TStatus][number];

export function getInterviewTransitionTargets(
  status: InterviewStatus,
): InterviewStatus[] {
  return [...interviewTransitionTargets[status]];
}

export function canTransitionInterviewStatus(
  fromStatus: InterviewStatus,
  toStatus: InterviewStatus,
): boolean {
  return getInterviewTransitionTargets(fromStatus).includes(toStatus);
}

export function canReinviteFromInterviewStatus(
  status: InterviewStatus,
): boolean {
  return [
    InterviewStatus.Rejected,
    InterviewStatus.Cancelled,
    InterviewStatus.Passed,
    InterviewStatus.NotPassed,
  ].includes(status);
}

export interface InterviewStatusHistoryDto {
  historyId: string;
  fromStatus?: InterviewStatus;
  toStatus: InterviewStatus;
  sourceType: 'candidate' | 'enterprise' | 'platform' | 'system';
  operatorName?: string;
  remark?: string;
  createdAt: string;
}

export interface TransitionInterviewRequestDto {
  status: InterviewStatus;
  remark?: string;
}

export interface InterviewActionRequestDto {
  remark?: string;
  scheduledAt?: string;
  contactMethod?: EnterpriseInterviewMethod;
  interviewLink?: string;
  interviewLocation?: string;
}

export interface InterviewReadQueryDto extends DateRangeQuery {
  status?: InterviewStatus | string;
  keyword?: string;
  method?: string;
  page?: number | string;
  pageSize?: number | string;
}

export type EnterpriseInterviewQueryDto = InterviewReadQueryDto;
export type MiniappInterviewQueryDto = InterviewReadQueryDto;

export interface ResumeSummaryDto {
  userId: string;
  name?: string;
  mobileMasked?: string;
  highestEducation?: ResumeEducation;
  workYears?: ResumeWorkYears;
  jobExpectationTitle?: string;
  cities: string[];
}

export interface ApplicationInterviewResultSummaryDto {
  interviewId: string;
  status: InterviewStatus.Passed | InterviewStatus.NotPassed;
  concludedAt: string;
  remark?: string;
}

export interface EnterpriseApplicationListItemDto {
  applicationId: string;
  job: {
    jobId: string;
    jobGroupId: string;
    title: string;
  };
  resumeSummary: ResumeSummaryDto;
  status: ApplicationStatus;
  statusSource: 'enterprise' | 'platform' | 'system';
  availableActions: EnterpriseApplicationAvailableActionDto[];
  interviewResultSummary?: ApplicationInterviewResultSummaryDto;
  submittedAt: string;
  updatedAt: string;
}

export interface MaskedResumeSnapshotDto {
  resumeId: string;
  userId: string;
  name?: string;
  mobileMasked?: string;
  basicInfo: Omit<ResumeBasicInfoDto, 'mobile' | 'wechat'> & {
    mobile?: string;
    wechat?: string;
    avatarUrl?: string;
  };
  disabilityInfo: ResumeDisabilityInfoDto;
  jobExpectations: ResumeJobExpectationDto[];
  experienceSummary: ResumeExperienceSummaryDto;
  accessibilityTags: string[];
  attachments?: ResumeAttachmentViewDto[];
  completenessScore: number;
  missingRequiredFields: string[];
  updatedAt: string;
}

export interface ApplicationStatusHistoryDto {
  historyId: string;
  fromStatus?: ApplicationStatus;
  toStatus: ApplicationStatus;
  sourceType: 'enterprise' | 'platform' | 'system';
  operatorId?: string;
  operatorName?: string;
  remark?: string;
  createdAt: string;
}

export interface EnterpriseApplicationDetailDto extends EnterpriseApplicationListItemDto {
  company: {
    companyId: string;
    companyName: string;
  };
  resumeSnapshot: MaskedResumeSnapshotDto;
  statusHistory: ApplicationStatusHistoryDto[];
  viewedAt?: string;
}

export interface EnterpriseApplicationInterviewDto {
  interviewId: string;
  applicationId: string;
  status: InterviewStatus;
  interviewTime?: string;
  interviewMethod?: string;
  interviewLink?: string;
  interviewLocation?: string;
  contactName?: string;
  contactMobile?: string;
  remark?: string;
  statusHistory: InterviewStatusHistoryDto[];
  createdAt: string;
  updatedAt: string;
}

export interface InterviewJobSummaryDto {
  jobId: string;
  jobGroupId: string;
  title: string;
}

export interface InterviewCompanySummaryDto {
  companyId: string;
  companyName: string;
}

export interface InterviewCandidateSummaryDto {
  userId: string;
  name?: string;
  mobileMasked?: string;
}

export interface InterviewReadBaseDto extends EnterpriseApplicationInterviewDto {
  scheduledAt?: string;
  contactMethod?: string;
  contactPhone?: string;
  job: InterviewJobSummaryDto;
  company: InterviewCompanySummaryDto;
}

export interface EnterpriseInterviewListItemDto extends InterviewReadBaseDto {
  candidate: InterviewCandidateSummaryDto;
}

export interface EnterpriseInterviewStatusCountsDto {
  all: number;
  pending_confirmation: number;
  accepted: number;
  rejected: number;
  cancelled: number;
  passed: number;
  not_passed: number;
}

export interface EnterpriseInterviewListDto {
  items: EnterpriseInterviewListItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  statusCounts: EnterpriseInterviewStatusCountsDto;
}

export interface EnterpriseInterviewDetailDto extends EnterpriseInterviewListItemDto {
  resumeSnapshot?: MaskedResumeSnapshotDto;
}

export type MiniappInterviewListItemDto = Omit<InterviewReadBaseDto, 'job'> & {
  job: MiniappApplicationJobSnapshotDto;
};

export type MiniappInterviewDetailDto = MiniappInterviewListItemDto;

export interface AdminInterviewQueryDto {
  keyword?: string;
  status?: InterviewStatus | string;
  page?: number | string;
  pageSize?: number | string;
}

export interface AdminInterviewListItemDto extends InterviewReadBaseDto {
  candidate: InterviewCandidateSummaryDto;
  latestRemark?: string;
}

export interface InterviewFollowRecordDto {
  followId: string;
  note: string;
  operatorId: string;
  createdAt: string;
}

export interface AdminInterviewDetailDto extends Omit<AdminInterviewListItemDto, 'candidate'> {
  candidate: InterviewCandidateSummaryDto & {
    mobile?: string;
  };
  resumeSnapshot?: MaskedResumeSnapshotDto;
  followRecords: InterviewFollowRecordDto[];
}

export interface FollowAdminInterviewRequestDto {
  note?: string;
}

export interface AdminInterviewResultRequestDto {
  remark?: string;
}

export interface ReinviteEnterpriseApplicationInterviewResultDto {
  previousInterview: EnterpriseApplicationInterviewDto;
  interview: EnterpriseApplicationInterviewDto;
}

export interface InterviewActionResultDto {
  interview: EnterpriseApplicationInterviewDto;
}

export interface EnterpriseApplicationActionResultDto extends EnterpriseApplicationDetailDto {
  interview?: EnterpriseApplicationInterviewDto;
}

export interface EnterpriseApplicationAttachmentDownloadDto {
  attachmentId: string;
  downloadUrl: string;
}

export interface EnterpriseCandidateQueryDto {
  keyword?: string;
  page?: number | string;
  pageSize?: number | string;
}

export interface EnterpriseCandidateByJobQueryDto {
  keyword?: string;
  jobIds?: string | string[];
  sort?: 'match' | 'updated_at';
  page?: number | string;
  pageSize?: number | string;
}

export interface EnterpriseCandidateByJobOptionDto {
  jobId: string;
  title: string;
  jobCatalogLeafId: string;
  jobCatalogLevel1Name: string;
  jobCatalogLevel2Name: string;
  standardJobCode?: string;
  standardJobName?: string;
  updatedAt: string;
}

export interface EnterpriseTalentKeywordSearchQueryDto {
  workYears?: string[];
  education?: string[];
  schools?: string[];
  majors?: string[];
  disabilityTypes?: string[];
  disabilityLevels?: string[];
  skills?: string[];
  companies?: string[];
  salaryMin?: number | string;
  salaryMax?: number | string;
  sort?: 'match' | 'updated_at';
  page?: number | string;
  pageSize?: number | string;
}

export interface EnterpriseTalentKeywordSearchItemDto {
  candidateId: string;
  candidateName?: string;
  highestEducation?: string;
  workYears?: string;
  expectedSalary?: string;
  matchScore: number;
  updatedAt: string;
}

export interface EnterpriseTalentKeywordSearchResponseDto {
  items: EnterpriseTalentKeywordSearchItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface EnterpriseCandidateListItemDto {
  candidateId: string;
  candidateName?: string;
  maskedMobile?: string;
  city?: string;
  highestEducation?: string;
  workYears?: string;
  expectedPosition?: string;
  expectedCity?: string;
  expectedSalary?: string;
  certificationStatus?: string;
  attachmentResumeName?: string;
}

export interface EnterpriseCandidateByJobListItemDto extends EnterpriseCandidateListItemDto {
  matchScore?: number;
  matchType?: Exclude<JobCatalogRelevanceLevel, 'unrelated'>;
  updatedAt: string;
}

export interface EnterpriseCandidateByJobMatchedJobDto {
  jobId: string;
  title: string;
  matchType: Exclude<JobCatalogRelevanceLevel, 'unrelated'>;
}

export interface EnterpriseCandidateDetailDto extends EnterpriseCandidateListItemDto {
  mobile?: string;
  wechat?: string;
  disabilityInfo?: {
    disabilityType?: string;
    disabilityLevel?: string;
    disabilityAuthStatus?: string;
  };
  accessibilityTags: string[];
  skills: string[];
  educationSummary: string[];
  workSummary: string[];
  detailContactNote?: string;
  attachmentResumeUrl?: string;
}

export type EnterpriseResumeContactField = 'mobile' | 'wechat';

export interface EnterpriseResumeContactRevealResponseDto {
  candidateId: string;
  field: EnterpriseResumeContactField;
  value: string;
}

export interface EnterpriseCandidateByJobListResponseDto {
  items: EnterpriseCandidateByJobListItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  jobOptions: EnterpriseCandidateByJobOptionDto[];
  selectedJobIds: string[];
  activeSort: 'match' | 'updated_at';
}

export interface EnterpriseCandidateByJobDetailDto extends EnterpriseCandidateDetailDto {
  matchingJobs: EnterpriseCandidateByJobMatchedJobDto[];
}

export interface EnterprisePublicTalentResumeDto {
  candidateId: string;
  candidateName?: string;
  resumeMobile?: string;
  wechat?: string;
  gender?: ResumeGender;
  birthMonth?: string;
  avatarUrl?: string;
  jobExpectations: EnterprisePublicTalentResumeExpectationDto[];
  highestEducation?: ResumeEducation;
  workYears?: ResumeWorkYears;
  certificationStatus?: MiniappDisabilityCertificationStatusMetaDto;
  disabilityInfo: { disabilityType?: string; disabilityLevel?: string; };
  accessibilityTags: string[];
  skills: string[];
  educationExperiences: ResumeEducationExperienceDto[];
  workExperiences: EnterprisePublicTalentResumeWorkExperienceDto[];
}

export interface EnterprisePublicTalentResumeExpectationDto {
  expectationId: string;
  title: string;
  standardJobCode?: string;
  standardJobName?: string;
  cities: string[];
  salaryExpectation?: string;
  salaryMin?: number;
  salaryMax?: number;
  industries?: string[];
}

export interface EnterprisePublicTalentResumeWorkExperienceDto {
  company: string;
  title: string;
  description?: string;
  performance?: string;
  startMonth?: string;
  endMonth?: string | null;
  isCurrent?: boolean;
}

export interface AdminApplicationLeadQueryDto {
  keyword?: string;
  candidateNameOrMobile?: string;
  companyName?: string;
  jobTitle?: string;
  status?: ApplicationStatus | DeliveryLeadStatus | string;
  city?: string;
  submittedFrom?: string;
  submittedTo?: string;
  slaStatus?: 'overdue' | 'all';
  page?: number | string;
  pageSize?: number | string;
}

export interface AdminApplicationLeadStatusCountsDto {
  total: number;
  pending_assignment: number;
  pending_follow: number;
  following: number;
  completed: number;
}

export type ApplicationLeadSource = 'candidate_apply' | 'enterprise_invite';

export interface AdminApplicationLeadListItemDto {
  leadId: string;
  applicationId: string;
  source: ApplicationLeadSource;
  candidate: {
    userId: string;
    name?: string;
    mobileMasked?: string;
  };
  company: {
    companyId: string;
    companyName: string;
  };
  job: {
    jobId: string;
    title: string;
  };
  applicationStatus: ApplicationStatus;
  leadStatus: DeliveryLeadStatus;
  statusStartedAt: string;
  statusDurationDays: number;
  assignedTo?: string;
  assignedStaffId?: string;
  nextFollowAt?: string;
  timeoutType?: string;
  priority: 'normal' | 'high';
  latestRemark?: string;
  completionReason?: string;
  latestUpdatedAt: string;
  createdAt: string;
}

export interface LeadFollowRecordDto {
  followId: string;
  contactTarget: 'candidate' | 'enterprise';
  contactResult: string;
  note?: string;
  demandTags: string[];
  nextFollowAt?: string;
  operatorName?: string;
  createdAt: string;
}

export interface AdminApplicationLeadDetailDto extends AdminApplicationLeadListItemDto {
  resumeSummary: MaskedResumeSnapshotDto;
  statusHistory: ApplicationStatusHistoryDto[];
  followRecords: LeadFollowRecordDto[];
  followUpRecords: LeadFollowRecordDto[];
  latestInterview?: EnterpriseApplicationInterviewDto;
}

export interface AssignApplicationLeadRequestDto {
  assignedTo: string;
}

export interface FollowApplicationLeadRequestDto {
  contactTarget: 'candidate' | 'enterprise';
  note: string;
  demandTags?: string[];
  nextFollowAt?: string;
}

export interface AdminApplicationLeadUnifiedFollowupRequestDto {
  contactTarget: 'candidate' | 'enterprise';
  note?: string;
  applicationStatus?: ApplicationStatus;
  interviewInfo?: {
    interviewTime?: string;
    interviewMethod?: EnterpriseInterviewMethod;
    interviewLink?: string;
    interviewLocation?: string;
    contactName?: string;
    contactMobile?: string;
    remark?: string;
  };
}

export interface CompleteApplicationLeadRequestDto {
  completionReason: string;
}

export interface EnterpriseWorkbenchSummaryDto {
  applications: {
    pendingCount: number;
    submittedCount: number;
    viewedCount: number;
  };
  interviews: {
    pendingConfirmationCount: number;
    acceptedCount: number;
    rejectedCount: number;
    cancelledCount: number;
    passedCount: number;
    notPassedCount: number;
    todayCount: number;
  };
  platformOverrideReminderCount: number;
  jobs: {
    totalCount: number;
    draftCount: number;
    pendingAuditCount: number;
    publishedCount: number;
    offlineCount: number;
  };
}

export interface AdminWorkbenchSummaryDto {
  audits: {
    companyOnboardingPendingCount: number;
    disabilityCertificationPendingCount: number;
    jobPostingPendingCount: number;
  };
  applicationLeads: {
    totalCount: number;
    pendingAssignmentCount: number;
    pendingFollowCount: number;
    followingCount: number;
  };
  interviews: {
    totalCount: number;
    pendingConfirmationCount: number;
    acceptedCount: number;
    rejectedCount: number;
    cancelledCount: number;
    passedCount: number;
    notPassedCount: number;
  };
  abnormalStatusCount: number;
}

export interface MiniappOverviewSummaryDto {
  applications: {
    totalCount: number;
    pendingConfirmationInterviewCount: number;
    acceptedInterviewCount: number;
  };
  messages: {
    unreadCount: number;
  };
  certification: {
    realnameStatus: 'verified' | 'missing';
    disabilityCertificationStatus: MiniappDisabilityCertificationStatus;
  };
  resume: {
    completenessScore: number;
    missingRequiredFields: string[];
  };
}

export interface AdminEntityAggregationQueryDto {
  keyword?: string;
  status?: string;
  page?: number | string;
  pageSize?: number | string;
}

export interface AdminDisabledPersonEntityListItemDto {
  userId: string;
  name?: string;
  mobileMasked?: string;
  disabilityType?: string;
  disabilityLevel?: string;
  certificationStatus: MiniappDisabilityCertificationStatus;
  latestAuditTaskId?: string;
  applicationCount: number;
  latestUpdatedAt: string;
}

export interface AdminDisabledPersonEntityDetailDto extends AdminDisabledPersonEntityListItemDto {
  contact: {
    mobile?: string;
    wechat?: string;
  };
  latestCertification: {
    auditTaskId: string;
    applicationId: string;
    status: DisabilityCertificationAuditStatus;
    submittedAt: string;
    reviewedAt?: string | null;
    reviewerId?: string | null;
    rejectReason?: string | null;
  };
  applications: Array<{
    applicationId: string;
    leadId: string;
    companyId: string;
    companyName: string;
    jobId: string;
    jobTitle: string;
    applicationStatus: ApplicationStatus;
    leadStatus: DeliveryLeadStatus;
    latestUpdatedAt: string;
  }>;
}

export interface AdminCompanyEntityListItemDto {
  companyId: string;
  companyName: string;
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  authStatus: CompanyAuthStatus | string;
  latestAuditTaskId?: string;
  jobCount: number;
  applicationCount: number;
  latestUpdatedAt: string;
}

export interface AdminCompanyEntityDetailDto extends AdminCompanyEntityListItemDto {
  latestAudit: {
    auditTaskId: string;
    status: CompanyAuthStatus | string;
    submittedAt: string;
    reviewedAt?: string | null;
    reviewerId?: string | null;
    rejectReason?: string | null;
  };
  contact: {
    recruitmentContactName: string;
    recruitmentContactMobile: string;
    adminMobile: string;
  };
  jobs: Array<{
    jobId: string;
    auditTaskId?: string;
    title: string;
    status: JobStatus;
    latestUpdatedAt: string;
  }>;
}

export interface AdminJobEntityListItemDto {
  jobId: string;
  auditTaskId?: string;
  title: string;
  companyId: string;
  companyName: string;
  status: JobStatus;
  city?: string;
  applicationCount: number;
  latestUpdatedAt: string;
}

export interface AdminJobEntityDetailDto extends AdminJobEntityListItemDto {
  latestAudit: {
    auditTaskId?: string;
    status: JobStatus;
    submittedAt?: string;
    reviewedAt?: string | null;
    rejectReason?: string | null;
  };
  company: {
    companyId: string;
    companyName: string;
  };
  applications: Array<{
    applicationId: string;
    leadId: string;
    candidateName?: string;
    applicationStatus: ApplicationStatus;
    leadStatus: DeliveryLeadStatus;
    latestUpdatedAt: string;
  }>;
}

export interface EnterpriseSessionAccount {
  id: string;
  name: string;
  phone: string;
}

export interface AdminCurrentAuthIdentityDto {
  accountId: string;
  accountName: string;
  roles: string[];
  permissions: string[];
  mustChangePassword: boolean;
}

export interface AdminCurrentPasswordChangeDto {
  currentPassword: string;
  newPassword: string;
}

export interface EnterpriseCurrentAuthIdentityDto {
  accountId: string;
  accountName: string;
  companyId: string;
  companyName: string;
}

export interface EnterpriseSessionCompany {
  id: string;
  name: string;
  shortName: string;
  authStatus: CompanyAuthStatus;
}

export interface EnterpriseSession {
  account: EnterpriseSessionAccount;
  company: EnterpriseSessionCompany;
  roles: EnterpriseRoleCode[];
  permissions: EnterprisePermissionCode[];
  dataScope: EnterpriseDataScope;
}

export function isEnterpriseAdminSession(session: EnterpriseSession): boolean {
  return session.roles.includes(EnterpriseRoleCode.Admin);
}

export function hasEnterprisePermission(
  session: Pick<EnterpriseSession, 'permissions'>,
  permission: EnterprisePermissionCode,
): boolean {
  return session.permissions.includes(permission);
}

export type CompanyProfileContentSection = Record<
  string,
  string | number | boolean | null
>;

export type CompanyOvertimePolicy =
  | 'no_overtime'
  | 'occasional_overtime'
  | 'flexible_work';
export type CompanyRestSchedule = 'weekends_off' | 'shift_rotation';

export const companyWorkScheduleMinuteStep = 5;

export const companyOvertimePolicyOptions: ReadonlyArray<{
  value: CompanyOvertimePolicy;
  label: string;
}> = [
  { value: 'no_overtime', label: '不加班' },
  { value: 'occasional_overtime', label: '偶尔加班' },
  { value: 'flexible_work', label: '弹性工作' },
];

export const companyRestScheduleOptions: ReadonlyArray<{
  value: CompanyRestSchedule;
  label: string;
}> = [
  { value: 'weekends_off', label: '双休' },
  { value: 'shift_rotation', label: '排班轮休' },
];

export interface CompanyWorkScheduleDto {
  workStartTime?: string;
  workEndTime?: string;
  overtimePolicy?: CompanyOvertimePolicy;
  restSchedule?: CompanyRestSchedule;
}

export type CompanyBenefitGroupCode =
  | 'insurance'
  | 'compensation'
  | 'leave'
  | 'living';
export type CompanyBenefitCode =
  | 'social_insurance_housing_fund'
  | 'supplemental_medical'
  | 'accident_insurance'
  | 'health_check'
  | 'year_end_bonus'
  | 'performance_bonus'
  | 'guaranteed_salary'
  | 'base_salary_commission'
  | 'stock_options'
  | 'enterprise_annuity'
  | 'overtime_allowance'
  | 'night_shift_allowance'
  | 'holiday_overtime_pay'
  | 'triple_holiday_pay'
  | 'paid_annual_leave'
  | 'employee_trip'
  | 'meals_provided'
  | 'meal_allowance'
  | 'snacks'
  | 'team_building'
  | 'accommodation_provided'
  | 'housing_allowance'
  | 'work_uniform'
  | 'shuttle_bus'
  | 'communication_allowance'
  | 'heat_allowance'
  | 'holiday_benefits'
  | 'birthday_benefits'
  | 'transportation_allowance';

export interface CompanyBenefitDisplayMetaDto {
  maxSelectedItems: number;
  groups: ReadonlyArray<{
    code: CompanyBenefitGroupCode;
    label: string;
    items: ReadonlyArray<{ code: CompanyBenefitCode; label: string }>;
  }>;
}

export interface UpdateCompanyWorkScheduleRequestDto {
  workStartTime?: string | null;
  workEndTime?: string | null;
  overtimePolicy?: CompanyOvertimePolicy | null;
  restSchedule?: CompanyRestSchedule | null;
}

export interface CompanyIntroductionDto {
  tagline?: string;
  overview?: string;
  history?: string;
  honors?: string;
  culture?: string;
}

export interface UpdateCompanyIntroductionRequestDto {
  tagline?: string | null;
  overview?: string | null;
  history?: string | null;
  honors?: string | null;
  culture?: string | null;
}

export type CompanyPromotionCode =
  | 'assessment_promotion'
  | 'regular_promotion'
  | 'career_path';
export type CompanyIncentiveCode =
  | 'regular_salary_adjustment'
  | 'performance_salary_adjustment'
  | 'promotion_salary_increase'
  | 'project_bonus'
  | 'team_bonus'
  | 'individual_bonus'
  | 'performance_commission'
  | 'stock_options'
  | 'talent_subsidy';
export type CompanyTrainingCode =
  | 'senior_junior_mentoring'
  | 'one_to_one_mentor'
  | 'paid_pre_job_training'
  | 'regular_internal_training'
  | 'professional_skills_training'
  | 'internal_course_resources'
  | 'expert_led_team'
  | 'networking'
  | 'domestic_overseas_study'
  | 'campus_training';

export interface CompanyTalentDevelopmentDto {
  promotionCodes: CompanyPromotionCode[];
  incentiveCodes: CompanyIncentiveCode[];
  trainingCodes: CompanyTrainingCode[];
  moreInfo?: string;
}

export interface UpdateCompanyTalentDevelopmentRequestDto {
  promotionCodes?: CompanyPromotionCode[] | null;
  incentiveCodes?: CompanyIncentiveCode[] | null;
  trainingCodes?: CompanyTrainingCode[] | null;
  moreInfo?: string | null;
}

export type CompanyTalentDevelopmentDisplayGroupDto =
  | {
      code: 'promotion';
      field: 'promotionCodes';
      label: string;
      items: ReadonlyArray<{ code: CompanyPromotionCode; label: string }>;
    }
  | {
      code: 'incentive';
      field: 'incentiveCodes';
      label: string;
      items: ReadonlyArray<{ code: CompanyIncentiveCode; label: string }>;
    }
  | {
      code: 'training';
      field: 'trainingCodes';
      label: string;
      items: ReadonlyArray<{ code: CompanyTrainingCode; label: string }>;
    };

export interface CompanyTalentDevelopmentDisplayMetaDto {
  groups: ReadonlyArray<CompanyTalentDevelopmentDisplayGroupDto>;
}

export interface CompanyProfileContentDto {
  companyId: string;
  address: string | null;
  location: AddressCoordinateDto | null;
  workSchedule: CompanyWorkScheduleDto | null;
  benefitCodes: string[];
  introduction: CompanyIntroductionDto | null;
  talentDevelopment: CompanyTalentDevelopmentDto | null;
  updatedAt: string | null;
}

export interface UpdateCompanyProfileContentRequestDto {
  address?: string;
  location?: AddressCoordinateDto | null;
  workSchedule?: UpdateCompanyWorkScheduleRequestDto | null;
  benefitCodes?: string[];
  introduction?: UpdateCompanyIntroductionRequestDto | null;
  talentDevelopment?: UpdateCompanyTalentDevelopmentRequestDto | null;
}
