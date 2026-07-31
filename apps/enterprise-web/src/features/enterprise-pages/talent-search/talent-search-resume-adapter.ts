import type {
  EnterprisePublicTalentResumeDto,
  EnterpriseResumeContactField,
  EnterpriseResumeContactRevealResponseDto,
} from '@nuanyi/shared-kernel';

import { requestEnterpriseApiData } from '../../enterprise-session/enterprise-api-transport';

export type TalentSearchResumeRecord = EnterprisePublicTalentResumeDto;

const talentSearchResumeContactReadErrorMessage = '联系方式读取失败，请稍后重试。';

export async function getTalentSearchResume(candidateId: string): Promise<TalentSearchResumeRecord> {
  const payload = await requestEnterpriseApiData<EnterprisePublicTalentResumeDto>(
    `/enterprise/talent-search/candidates/${encodeURIComponent(candidateId)}/resume`,
    { method: 'GET', cache: 'no-store', fallbackMessage: '简历详情暂不可用，请稍后重试。' },
  );

  return payload;
}

export async function revealTalentSearchResumeContact(
  candidateId: string,
  field: EnterpriseResumeContactField,
): Promise<string> {
  const result = await requestEnterpriseApiData<EnterpriseResumeContactRevealResponseDto>(
    `/enterprise/talent-search/candidates/${encodeURIComponent(candidateId)}/resume/contact?field=${field}`,
    { method: 'GET', cache: 'no-store', fallbackMessage: talentSearchResumeContactReadErrorMessage },
  );
  return result.value;
}
