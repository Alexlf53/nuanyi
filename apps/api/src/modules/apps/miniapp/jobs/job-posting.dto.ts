import {
  type CoordinateSystem,
  type JobCatalogRelevanceLevel,
  type JobSalaryMode,
  type JobSalaryRangeDto,
  type JobStatus,
  type PublicJobDisabilityType,
  type PublicJobRecommendationReasonDto,
} from '@nuanyi/shared-kernel';

export interface MiniappJobPostingDto {
  jobId: string;
  title: string;
  standardJobName?: string;
  companyId: string;
  companyName: string;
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

export interface MiniappJobPostingQueryDto {
  page?: string;
  pageSize?: string;
  sort?: string;
  keyword?: string;
  city?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
  salaryRange?: string;
  companyNature?: string;
  companySize?: string;
  disabilityType?: PublicJobDisabilityType;
  disabilityLevel?: string;
}
