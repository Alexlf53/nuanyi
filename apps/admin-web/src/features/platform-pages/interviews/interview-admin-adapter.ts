import type {
  AdminInterviewListViewModel,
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

async function readAdminInterviewDetailsFromApi() {
  const page = await requestAdminInterviewList();
  const details = await Promise.all(
    page.items.map(async (item) => {
      try {
        return toInterviewDetailViewModel(await requestAdminInterviewDetail(item.interviewId));
      } catch {
        return toInterviewDetailViewModel(item);
      }
    }),
  );

  return details;
}

export async function listAdminInterviewsFromDataSource(): Promise<AdminInterviewListViewModel> {
  const details = await readAdminInterviewDetailsFromApi();
  return buildInterviewListViewModel(details);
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

  return toInterviewDetailViewModel(await requestAdminInterviewDetail(payload.interviewId));
}

export async function recordAdminInterviewStatusFromDataSource(payload: AdminInterviewSetStatusPayload) {
  await requestAdminInterviewSetStatus(payload.interviewId, {
    status: payload.status,
    remark: payload.remark,
  });

  return toInterviewDetailViewModel(await requestAdminInterviewDetail(payload.interviewId));
}
