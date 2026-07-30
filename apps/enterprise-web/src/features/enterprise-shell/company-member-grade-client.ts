import { requestEnterpriseApiData } from '../enterprise-session/enterprise-api-transport';
import { getEnterpriseAuthSessionFromBrowser } from '../enterprise-session/enterprise-session';

export interface CompanyMemberGrade {
  code: string;
  name: string;
}

const memberGradeCache = new Map<string, CompanyMemberGrade>();
const memberGradeRequests = new Map<string, Promise<CompanyMemberGrade>>();

export function getCachedCompanyMemberGrade(companyId: string): CompanyMemberGrade | undefined {
  return memberGradeCache.get(companyId);
}

export function getCompanyMemberGrade(companyId: string): Promise<CompanyMemberGrade> {
  const cachedGrade = memberGradeCache.get(companyId);
  if (cachedGrade) return Promise.resolve(cachedGrade);

  const pendingRequest = memberGradeRequests.get(companyId);
  if (pendingRequest) return pendingRequest;

  const request = requestEnterpriseApiData<CompanyMemberGrade>('/enterprise/member-grade', {
    method: 'GET',
    cache: 'no-store',
    fallbackMessage: '会员等级未加载，请稍后重试。',
    sessionContext: getEnterpriseAuthSessionFromBrowser(),
  }).then((grade) => {
    memberGradeCache.set(companyId, grade);
    memberGradeRequests.delete(companyId);
    return grade;
  }).catch((error: unknown) => {
    memberGradeRequests.delete(companyId);
    throw error;
  });

  memberGradeRequests.set(companyId, request);
  return request;
}
