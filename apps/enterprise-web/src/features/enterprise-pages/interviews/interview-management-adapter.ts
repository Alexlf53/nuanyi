import {
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';

import type {
  EnterpriseInterviewSessionContext,
  InterviewDetail,
  InterviewListQuery,
  InterviewListResult,
} from './interview-contract';
import {
  ensureEnterpriseInterviewSessionContext,
  getInterviewDetailFromApi,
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
export { mapEnterpriseInterviewDtoForTypecheck } from './interview-mapper';
export {
  buildEnterpriseInterviewApiListQuery,
} from './interview-api-client';
export {
  buildInterviewActionRequest,
  executeEnterpriseInterviewAction,
  getInterviewActionRequestPath,
  getInterviewActionRefreshWarningMessage,
  getInterviewActionSuccessMessage,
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
  ensureEnterpriseInterviewSessionContext(sessionContext);
  return listInterviewRecordsFromApi(query, sessionContext);
}

export async function getInterviewDetail(
  interviewId: string,
  sessionContext?: EnterpriseInterviewSessionContext,
): Promise<InterviewDetail> {
  ensureEnterpriseInterviewSessionContext(sessionContext);
  return getInterviewDetailFromApi(interviewId, sessionContext);
}
