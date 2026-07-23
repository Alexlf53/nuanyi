import type {
  EnterpriseCandidateByJobListItemDto,
  EnterpriseCandidateByJobOptionDto,
  EnterpriseCandidateByJobQueryDto,
} from '@nuanyi/shared-kernel';

export type TalentJobSearchQuery = EnterpriseCandidateByJobQueryDto;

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
