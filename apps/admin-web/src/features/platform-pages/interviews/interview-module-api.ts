import { InterviewStatus } from '@nuanyi/shared-kernel';
import {
  getAdminInterviewDetailFromDataSource,
  listAdminInterviewsFromDataSource,
  recordAdminInterviewFollowupFromDataSource,
  recordAdminInterviewResultFromDataSource,
  recordAdminInterviewStatusFromDataSource,
} from './interview-admin-adapter';
import type {
  AdminInterviewDetailViewModel,
  AdminInterviewListViewModel,
  AdminInterviewListQuery,
  AdminInterviewRecordResultPayload,
  AdminInterviewFollowupPayload,
  AdminInterviewSetStatusPayload,
} from './interview-admin-contract';

export type {
  AdminInterviewActionKey,
  AdminInterviewActionViewModel,
  AdminInterviewDetailViewModel,
  AdminInterviewDisplayTab,
  AdminInterviewListViewModel,
  AdminInterviewListQuery,
  AdminInterviewRecordResultPayload,
  AdminInterviewFollowupPayload,
  AdminInterviewSetStatusPayload,
  AdminInterviewRowViewModel,
} from './interview-admin-contract';
export {
  INTERVIEW_ACTION_DISABLED_REASON,
  INTERVIEW_EXCEPTION_ACTION_PENDING_REASON,
  INTERVIEW_API_PENDING_PREFIX,
  INTERVIEW_READINESS_MESSAGE,
  interviewAdminActionEndpoints,
  interviewAdminApiBasePath,
  interviewAdminApiEndpoints,
} from './interview-admin-policy';
export { type AdminInterviewApiListItemDto, type AdminInterviewApiDetailDto } from './interview-admin-client';

export type InterviewResultFormStatus = InterviewStatus.Passed | InterviewStatus.NotPassed;

export async function listAdminInterviews(query: AdminInterviewListQuery): Promise<AdminInterviewListViewModel> {
  return listAdminInterviewsFromDataSource(query);
}

export async function getAdminInterviewDetail(interviewId: string): Promise<AdminInterviewDetailViewModel> {
  return getAdminInterviewDetailFromDataSource(interviewId);
}

export async function recordAdminInterviewResult(
  payload: AdminInterviewRecordResultPayload,
): Promise<AdminInterviewDetailViewModel> {
  return recordAdminInterviewResultFromDataSource(payload);
}

export async function recordAdminInterviewFollowup(
  payload: AdminInterviewFollowupPayload,
): Promise<AdminInterviewDetailViewModel> {
  return recordAdminInterviewFollowupFromDataSource(payload);
}

export async function recordAdminInterviewStatus(
  payload: AdminInterviewSetStatusPayload,
): Promise<AdminInterviewDetailViewModel> {
  return recordAdminInterviewStatusFromDataSource(payload);
}
