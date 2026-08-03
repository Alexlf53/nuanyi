import {
  type AccessibilityTag,
  type BaseJobPostingRequestDto,
  type CoordinateSystem,
  type CompanySize,
  type JobSalaryRangeDto,
  type JobPostingAuditLogEntryDto,
  type JobPostingAuditLogsDto,
  type JobPostingAuditTaskDto,
  type JobPostingDto,
  type JobPostingLogOperation,
  type PublicJobCompanyNature,
  type PublicJobSearchQueryDto,
  type JobPostingReviewResult,
  JobStatus,
  type SubmitJobPostingRequestDto,
} from '@nuanyi/shared-kernel';
import type { PublicJobRecommendationProfile } from './public-job-recommendation';

export type CompanyAuthStatusForJobPosting = 'approved' | 'platform_pending' | 'rejected';

export type LegacyRangeJobPostingRequestDto = BaseJobPostingRequestDto & {
  salaryMode?: undefined;
  salaryMin: number;
  salaryMax: number;
  salaryMonths?: number | null;
  salaryRange?: JobSalaryRangeDto | null;
};

export type SubmitJobPostingInput = (SubmitJobPostingRequestDto | LegacyRangeJobPostingRequestDto) & {
  salaryRange?: JobSalaryRangeDto | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryMonths?: number | null;
  standardJobCode?: string;
  standardJobName?: string;
  jobCatalogLeafId?: string;
  jobId?: string;
  companyId: string;
  companyName: string;
  accountId: string;
  companyAuthStatus: CompanyAuthStatusForJobPosting;
};

export interface JobPostingScope {
  companyId: string;
  accountId: string;
}

export interface ReviewJobPostingInput {
  auditTaskId: string;
  result: JobPostingReviewResult;
  rejectReason?: string;
  reviewerId: string;
}

export interface JobPostingRecord extends JobPostingDto {
  jobCatalogLevel1Name?: string;
  jobCatalogLevel2Name?: string;
  auditTaskId?: string;
  auditType?: 'job_posting';
  companyNature?: PublicJobCompanyNature;
  companySize?: CompanySize;
  latestUpdatedAt: string;
}

export interface JobPostingAuditHistoryEntry extends JobPostingAuditLogEntryDto {
  auditTaskId: string;
  jobId: string;
  fromStatus: JobStatus | null;
  toStatus: JobStatus;
  operatorId: string | null;
}

export interface PublicJobViewerLocation {
  longitude: number;
  latitude: number;
  coordinateSystem: CoordinateSystem;
}

export type PublishedJobPageInput = PublicJobSearchQueryDto & {
  currentExpectationTitle?: string;
  viewerLocation?: PublicJobViewerLocation;
  recommendationProfile?: PublicJobRecommendationProfile | null;
};

export const JOB_POSTING_REPOSITORY = Symbol('JOB_POSTING_REPOSITORY');

export interface JobPostingRepositoryPort {
  save(job: Omit<JobPostingRecord, 'jobId' | 'jobGroupId'>): JobPostingRecord;
  update(job: JobPostingRecord): JobPostingRecord;
  createAuditTask(job: JobPostingRecord): JobPostingRecord;
  findById(jobId: string): JobPostingRecord | null;
  findByAuditTaskId(auditTaskId: string): JobPostingRecord | null;
  findCurrentByAuditTaskId(auditTaskId: string): JobPostingRecord | null;
  listByCompany(companyId: string): JobPostingRecord[];
  listPublished(): JobPostingRecord[];
  listPublishedPage(input: PublishedJobPageInput): { items: JobPostingRecord[]; total: number };
  listAuditTasks(status?: JobStatus): JobPostingAuditTask[];
  appendAuditHistory(entry: JobPostingAuditHistoryEntry): void;
  listAuditHistory(auditTaskId: string): JobPostingAuditHistoryEntry[];
  listAuditHistoryByJobId(jobId: string): JobPostingAuditHistoryEntry[];
  delete(jobId: string): void;
}

export const JobPostingLogOperations = {
  SaveDraft: '企业保存职位草稿',
  SubmitAudit: '企业提交职位审核',
  Approve: '平台审核通过',
  Reject: '平台审核驳回',
  Publish: '企业上架职位',
  Offline: '企业下架职位',
} as const satisfies Record<string, JobPostingLogOperation>;

export type JobPostingAuditLogDto = JobPostingAuditLogEntryDto;
export type JobPostingAuditLogsResult = JobPostingAuditLogsDto;
export type JobPostingAuditTask = JobPostingAuditTaskDto;
export type JobPostingAccessibilityTag = AccessibilityTag;
