export type { MiniappJobPostingDto } from '@nuanyi/shared-kernel';
import type { PublicJobDisabilityType } from '@nuanyi/shared-kernel';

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
