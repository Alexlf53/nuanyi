import type {
  EnterpriseCandidateByJobListItemDto,
  EnterpriseCandidateByJobDetailDto,
  EnterpriseCandidateByJobOptionDto,
  EnterpriseCandidateByJobQueryDto,
} from '@nuanyi/shared-kernel';

export type TalentJobSearchQuery = EnterpriseCandidateByJobQueryDto;
export type TalentJobSearchDetail = EnterpriseCandidateByJobDetailDto;

export interface TalentJobSearchRecord {
  candidateId: string;
  candidateName: string;
  highestEducation: string;
  workYears: string;
  expectedSalary: string;
  city: string;
  matchScore?: number;
  matchType?: EnterpriseCandidateByJobListItemDto['matchType'];
  updatedAt: string;
  shortlisted: boolean;
}

export interface TalentJobSearchResult {
  items: TalentJobSearchRecord[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  jobOptions: EnterpriseCandidateByJobOptionDto[];
  activeJobId?: string;
  activeSort: 'match' | 'updated_at';
}
