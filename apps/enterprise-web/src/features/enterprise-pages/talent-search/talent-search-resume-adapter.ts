import type { EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';

import { requestEnterpriseApiData } from '../../enterprise-session/enterprise-api-transport';

export type TalentSearchResumeRecord = EnterprisePublicTalentResumeDto;

export async function getTalentSearchResume(candidateId: string): Promise<TalentSearchResumeRecord> {
  const payload = await requestEnterpriseApiData<EnterprisePublicTalentResumeDto>(
    `/enterprise/talent-search/candidates/${encodeURIComponent(candidateId)}/resume`,
    { method: 'GET', cache: 'no-store', fallbackMessage: '简历详情暂不可用，请稍后重试。' },
  );

  return payload;
}
