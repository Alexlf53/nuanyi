import {
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';
import {
  getMockInterviewDetail,
  listMockInterviewRecords,
} from './interview-mock';

import type {
  EnterpriseInterviewSessionContext,
  InterviewDetail,
  InterviewListQuery,
  InterviewListResult,
  InterviewRecord,
  InterviewResultFormValues,
} from './interview-contract';
import {
  matchesInterviewQuery,
} from './interview-mapper';
import {
  ensureEnterpriseInterviewSessionContext,
  getInterviewDetailFromApi,
  getInterviewReadSource,
  listInterviewRecordsFromApi,
} from './interview-api-client';

export type {
  EnterpriseInterviewSessionContext,
  ExecutableInterviewActionKey,
  InterviewActionDescriptor,
  InterviewActionFeedback,
  InterviewActionKey,
  InterviewApiFieldGapPolicy,
  InterviewDetail,
  InterviewListQuery,
  InterviewMethod,
  InterviewRecord,
  InterviewListResult,
  InterviewResultFormValues,
  InterviewReinviteFormGapPolicy,
  InterviewStatusPresentation,
  InterviewSummaryMetric,
  InterviewTimelineItem,
} from './interview-contract';
export {
  interviewStatusOptions,
  interviewMethodOptions,
  getInterviewApiFieldGapPolicy,
  getInterviewReinviteFormGapPolicy,
  getInterviewStatusPresentation,
  getInterviewMethodLabel,
  getInterviewActionDescriptors,
  getInterviewSummaryMetrics,
  getTodayInterviewAgenda,
  isExceptionInterviewStatus,
  isReinvitableInterviewStatus,
  isExecutableInterviewActionKey,
  isPendingInterviewDisplayStatus,
} from './interview-policy';
export { interviewRecentTimelineItems } from './interview-mock';
export { mapEnterpriseInterviewDtoForTypecheck } from './interview-mapper';
export {
  buildEnterpriseInterviewApiListQuery,
  getInterviewReadSource,
} from './interview-api-client';
export {
  buildInterviewActionRequest,
  executeEnterpriseInterviewAction,
  getInterviewActionExecutionReadiness,
  getInterviewActionRequestPath,
  getInterviewActionRefreshWarningMessage,
  getInterviewActionSuccessMessage,
  interviewActionEnabledEnvKey,
  interviewActionReadinessCopy,
} from './interview-actions';

export function createEnterpriseInterviewSessionContext(
  session: EnterpriseSession,
): EnterpriseInterviewSessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
  };
}

export async function listInterviewRecords(
  query: InterviewListQuery = {},
  sessionContext?: EnterpriseInterviewSessionContext,
): Promise<InterviewListResult> {
  if (getInterviewReadSource() === 'api') {
    ensureEnterpriseInterviewSessionContext(sessionContext);
    return listInterviewRecordsFromApi(query, sessionContext);
  }

  const items = await listMockInterviewRecords(query, matchesInterviewQuery);
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 5;
  return { items, total: items.length, page, pageSize };
}

export async function getInterviewDetail(
  interviewId: string,
  sessionContext?: EnterpriseInterviewSessionContext,
): Promise<InterviewDetail> {
  if (getInterviewReadSource() === 'api') {
    ensureEnterpriseInterviewSessionContext(sessionContext);
    return getInterviewDetailFromApi(interviewId, sessionContext);
  }

  return getMockInterviewDetail(interviewId);
}
