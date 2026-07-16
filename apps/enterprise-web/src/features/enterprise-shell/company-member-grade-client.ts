import { requestEnterpriseApiData } from '../enterprise-session/enterprise-api-transport';
import { getEnterpriseAuthSessionFromBrowser } from '../enterprise-session/enterprise-session';

export interface CompanyMemberGrade {
  code: string;
  name: string;
}

export async function getCompanyMemberGrade(): Promise<CompanyMemberGrade> {
  return requestEnterpriseApiData<CompanyMemberGrade>('/enterprise/member-grade', {
    method: 'GET',
    cache: 'no-store',
    fallbackMessage: '会员等级未加载，请稍后重试。',
    sessionContext: getEnterpriseAuthSessionFromBrowser(),
  });
}
