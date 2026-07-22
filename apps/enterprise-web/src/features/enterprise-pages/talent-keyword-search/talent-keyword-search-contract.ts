export interface TalentKeywordSearchQuery {
  workYears?: string[];
  education?: string[];
  schools?: string[];
  majors?: string[];
  disabilityTypes?: string[];
  disabilityLevels?: string[];
  skills?: string[];
  companies?: string[];
  salaryMin?: number;
  salaryMax?: number;
  sort?: 'match' | 'updated_at';
  page?: number;
  pageSize?: number;
}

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
