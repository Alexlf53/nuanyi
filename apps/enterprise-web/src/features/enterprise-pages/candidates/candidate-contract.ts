export interface CandidateListQuery {
  keyword?: string;
}

export interface EnterpriseCandidateSessionContext {
  companyId: string;
  accountId: string;
  companyName: string;
  companyAuthStatus: string;
}

export interface CandidateRecord {
  candidateId: string;
  candidateName: string;
  mobile: string;
  maskedMobile: string;
  city: string;
  highestEducation: string;
  workYears: string;
  expectedPosition: string;
  expectedCity: string;
  expectedSalary: string;
  disabilityInfo: string;
  certificationStatus: string;
  accessibilityTags: string[];
  skills: string[];
  educationSummary: string;
  workSummary: string;
  attachmentResumeName?: string;
  attachmentResumeUrl?: string;
  detailContactNote: string;
  latestNote: string;
}
