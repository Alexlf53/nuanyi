import {
  type AccessibilityTag,
  type JobPostingDto,
  type JobSalaryRangeDto,
  type JobSalaryMode,
  type EnterpriseJobPostingListDto,
  type EnterpriseJobPostingListQueryDto,
  type EnterpriseJobBatchPublishRequestDto as SharedEnterpriseJobBatchPublishRequestDto,
  type EnterpriseJobBatchPublishResponseDto as SharedEnterpriseJobBatchPublishResponseDto,
} from '@nuanyi/shared-kernel';

export type EnterpriseJobPostingDto = JobPostingDto;
export type EnterpriseJobPostingListResponseDto = EnterpriseJobPostingListDto;
export type EnterpriseJobPostingListQuery = EnterpriseJobPostingListQueryDto;
export type EnterpriseJobBatchPublishRequestDto = SharedEnterpriseJobBatchPublishRequestDto;
export type EnterpriseJobBatchPublishResponseDto = SharedEnterpriseJobBatchPublishResponseDto;

export interface SaveEnterpriseJobDraftRequestDto {
  jobId?: string;
  title?: string;
  jobCatalogLeafId?: string;
  standardJobCode?: string;
  standardJobName?: string;
  salaryMode?: JobSalaryMode;
  salaryRange?: JobSalaryRangeDto | null;
  salaryMin?: number;
  salaryMax?: number;
  salaryMonths?: number | null;
  salaryNegotiable?: boolean;
  salaryText?: string;
  headcount?: number;
  experienceRequirement?: string;
  educationRequirement?: string;
  disabilityType?: string;
  disabilityLevel?: string;
  tags?: string[];
  accessibilityTags?: AccessibilityTag[] | string[];
  description?: string;
  workTime?: string;
  benefits?: string[];
  province?: string;
  city?: string;
  district?: string;
  address?: string;
  workAddress?: string;
  latitude?: number;
  longitude?: number;
}
