import type { EnterpriseTalentKeywordSearchQueryDto } from '@nuanyi/shared-kernel';

export type TalentKeywordSearchQuery = EnterpriseTalentKeywordSearchQueryDto;

export interface TalentKeywordSearchRecord {
  candidateId: string;
  candidateName: string;
  highestEducation: string;
  workYears: string;
  expectedSalary: string;
  matchScore: number;
  updatedAt: string;
}

export interface TalentKeywordSearchResult {
  items: TalentKeywordSearchRecord[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
