import type {
  AdminInterviewListViewModel,
  AdminInterviewListQuery,
  AdminInterviewRecordResultPayload,
  AdminInterviewFollowupPayload,
  AdminInterviewSetStatusPayload,
} from './interview-admin-contract';
import {
  requestAdminInterviewDetail,
  requestAdminInterviewFollowup,
  requestAdminInterviewList,
  requestAdminInterviewNotPassed,
  requestAdminInterviewPassed,
  requestAdminInterviewSetStatus,
} from './interview-admin-client';
import { buildInterviewListViewModel, toInterviewDetailViewModel } from './interview-admin-mapper';

export async function getAdminInterviewDetailFromDataSource(interviewId: string) {
  return toInterviewDetailViewModel(await requestAdminInterviewDetail(interviewId));
}

export async function listAdminInterviewsFromDataSource(query: AdminInterviewListQuery): Promise<AdminInterviewListViewModel> {
  const page = await requestAdminInterviewList(query);
  return buildInterviewListViewModel(page.items.map(toInterviewDetailViewModel), page.pagination, undefined, false);
}

export async function recordAdminInterviewFollowupFromDataSource(payload: AdminInterviewFollowupPayload) {
  return toInterviewDetailViewModel(await requestAdminInterviewFollowup(payload.interviewId, { note: payload.note }));
}

export async function recordAdminInterviewResultFromDataSource(payload: AdminInterviewRecordResultPayload) {
  if (payload.result === 'passed') {
    await requestAdminInterviewPassed(payload.interviewId, { remark: payload.note });
  } else {
    await requestAdminInterviewNotPassed(payload.interviewId, { remark: payload.note });
  }

  return getAdminInterviewDetailFromDataSource(payload.interviewId);
}

export async function recordAdminInterviewStatusFromDataSource(payload: AdminInterviewSetStatusPayload) {
  await requestAdminInterviewSetStatus(payload.interviewId, {
    status: payload.status,
    remark: payload.remark,
  });

  return getAdminInterviewDetailFromDataSource(payload.interviewId);
}
