import type {
  CompanyAuthStatus,
  EnterprisePermissionCode,
  EnterpriseJobPostingStatusGroup,
  EnterpriseJobPostingStatusCountsDto,
} from '@nuanyi/shared-kernel';

export type EnterpriseJobAuditStatus = 'draft' | 'platform_pending' | 'approved' | 'rejected';
export type EnterpriseJobPublishStatus = 'not_published' | 'published' | 'offline';
export type EnterpriseJobSalaryMode = 'range' | 'negotiable';

export const enterpriseJobSalaryMaxValue = 999999;
export const enterpriseJobSalaryMonthsOptions = Array.from({ length: 13 }, (_, index) => 12 + index);
export const enterpriseJobDefaultSalaryMonths = 12;

export interface EnterpriseJobSalaryRange {
  min: number;
  max: number;
  months: number;
}

export type EnterpriseJobAction =
  | 'view'
  | 'edit'
  | 'save_draft'
  | 'submit_for_review'
  | 'publish'
  | 'unpublish'
  | 'delete';

export interface EnterpriseJobListQuery {
  keyword?: string;
  statusGroup?: EnterpriseJobPostingStatusGroup;
  page: number;
  pageSize: number;
}

export interface EnterpriseJobRecord {
  jobId: string;
  title: string;
  jobCatalogLeafId?: string;
  standardJobCode?: string;
  standardJobName?: string;
  city: string;
  province?: string;
  district?: string;
  salaryText: string;
  salaryMode?: EnterpriseJobSalaryMode;
  salaryRange?: EnterpriseJobSalaryRange;
  salaryNegotiable?: boolean;
  salaryMin?: number;
  salaryMax?: number;
  workAddress: string;
  description: string;
  experienceRequirement?: string;
  educationRequirement?: string;
  accessibilityTags?: string[];
  applications: number;
  auditStatus: EnterpriseJobAuditStatus;
  publishStatus: EnterpriseJobPublishStatus;
  updatedAt: string;
  availableActions: EnterpriseJobAction[];
  rejectReason?: string;
}

export interface EnterpriseJobListResult {
  items: EnterpriseJobRecord[];
  total: number;
  page: number;
  pageSize: number;
  statusCounts: EnterpriseJobPostingStatusCountsDto;
  apiReady: boolean;
}

export type EnterpriseJobDraftInput = Partial<
  Pick<
    EnterpriseJobRecord,
    | 'jobId'
    | 'title'
    | 'jobCatalogLeafId'
    | 'city'
    | 'province'
    | 'district'
    | 'salaryText'
    | 'salaryMode'
    | 'salaryRange'
    | 'salaryNegotiable'
    | 'salaryMin'
    | 'salaryMax'
    | 'workAddress'
    | 'description'
    | 'experienceRequirement'
    | 'educationRequirement'
    | 'accessibilityTags'
  >
>;

export interface EnterpriseJobSessionContext {
  companyId: string;
  companyName: string;
  companyAuthStatus: CompanyAuthStatus;
  accountId: string;
  permissions: EnterprisePermissionCode[];
}
