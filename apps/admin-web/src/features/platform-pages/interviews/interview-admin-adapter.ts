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
import {
  listFallbackAdminInterviews,
  recordFallbackAdminInterviewFollowup,
  recordFallbackAdminInterviewResult,
  recordFallbackAdminInterviewStatus,
} from './interview-admin-fallback';

async function readAdminInterviewDetailsFromApi() {
  const list = await requestAdminInterviewList();
  const details = await Promise.all(
    list.map(async (item) => {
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
  try {
    const details = await readAdminInterviewDetailsFromApi();
    return buildInterviewListViewModel(details);
  } catch {
    return buildInterviewListViewModel(await listFallbackAdminInterviews());
  }
}

export async function recordAdminInterviewFollowupFromDataSource(payload: AdminInterviewFollowupPayload) {
  try {
    return toInterviewDetailViewModel(await requestAdminInterviewFollowup(payload.interviewId, { note: payload.note }));
  } catch {
    return recordFallbackAdminInterviewFollowup(payload);
  }
}

export async function recordAdminInterviewResultFromDataSource(payload: AdminInterviewRecordResultPayload) {
  try {
    const requestResult =
      payload.result === 'passed'
        ? requestAdminInterviewPassed(payload.interviewId, { note: payload.note })
        : requestAdminInterviewNotPassed(payload.interviewId, { note: payload.note });

    return toInterviewDetailViewModel(
      await requestResult,
    );
  } catch {
    return recordFallbackAdminInterviewResult(payload);
  }
}

export async function recordAdminInterviewStatusFromDataSource(payload: AdminInterviewSetStatusPayload) {
  try {
    return toInterviewDetailViewModel(
      await requestAdminInterviewSetStatus(payload.interviewId, {
        status: payload.status,
        remark: payload.remark,
      }),
    );
  } catch {
    return recordFallbackAdminInterviewStatus(payload);
  }
}
