import {
  type AccessibilityTag,
  type JobPostingDto,
  type JobSalaryMode,
} from '@nuanyi/shared-kernel';

export type EnterpriseJobPostingDto = JobPostingDto;

export interface SaveEnterpriseJobDraftRequestDto {
  jobId?: string;
  title?: string;
  salaryMode?: JobSalaryMode;
  salaryMin?: number;
  salaryMax?: number;
  salaryNegotiable?: boolean;
  salaryText?: string;
  headcount?: number;
  experienceRequirement?: string;
  educationRequirement?: string;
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
