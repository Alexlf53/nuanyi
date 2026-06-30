import { type JobSalaryMode, type JobStatus } from '@nuanyi/shared-kernel';

export interface MiniappJobPostingDto {
  jobId: string;
  title: string;
  companyId: string;
  companyName: string;
  salaryMode: JobSalaryMode;
  salaryMin?: number | null;
  salaryMax?: number | null;
  experienceRequirement: string;
  educationRequirement: string;
  tags: string[];
  accessibilityTags: string[];
  description: string;
  province: string;
  city: string;
  district?: string;
  address: string;
  latitude: number;
  longitude: number;
  status: Extract<JobStatus, JobStatus.Published>;
  publishedAt?: string;
  updatedAt: string;
}

export interface MiniappJobPostingQueryDto {
  page?: string;
  pageSize?: string;
  keyword?: string;
  city?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
}
