import type { EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';

import { requestEnterpriseApiData } from '../../enterprise-session/enterprise-api-transport';

export interface TalentSearchResumeRecord {
  candidateId: string;
  candidateName?: string;
  city?: string;
  highestEducation?: string;
  workYears?: string;
  expectedPosition?: string;
  expectedCity?: string;
  expectedSalary?: string;
  certificationStatus?: string;
  disabilityInfo: EnterprisePublicTalentResumeDto['disabilityInfo'];
  accessibilityTags: string[];
  skills: string[];
  educationSummary: string[];
  workSummary: string[];
}

export async function getTalentSearchResume(candidateId: string): Promise<TalentSearchResumeRecord> {
  const payload = await requestEnterpriseApiData<EnterprisePublicTalentResumeDto>(
    `/enterprise/talent-search/candidates/${encodeURIComponent(candidateId)}/resume`,
    { method: 'GET', cache: 'no-store', fallbackMessage: '简历详情暂不可用，请稍后重试。' },
  );

  return {
    candidateId: payload.candidateId,
    candidateName: payload.candidateName,
    city: payload.city,
    highestEducation: payload.highestEducation,
    workYears: payload.workYears,
    expectedPosition: payload.expectedPosition,
    expectedCity: payload.expectedCity,
    expectedSalary: payload.expectedSalary,
    certificationStatus: payload.certificationStatus,
    disabilityInfo: payload.disabilityInfo,
    accessibilityTags: payload.accessibilityTags,
    skills: payload.skills,
    educationSummary: payload.educationSummary,
    workSummary: payload.workSummary,
  };
}
