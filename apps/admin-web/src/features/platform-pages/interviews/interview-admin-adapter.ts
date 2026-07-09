import type {
  AdminInterviewListViewModel,
  AdminInterviewRecordResultPayload,
  AdminInterviewFollowupPayload,
} from './interview-admin-contract';
import {
  requestAdminInterviewDetail,
  requestAdminInterviewFollowup,
  requestAdminInterviewList,
  requestAdminInterviewResult,
} from './interview-admin-client';
import { buildInterviewListViewModel, toInterviewDetailViewModel } from './interview-admin-mapper';
import {
  listFallbackAdminInterviews,
  recordFallbackAdminInterviewFollowup,
  recordFallbackAdminInterviewResult,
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
    return toInterviewDetailViewModel(
      await requestAdminInterviewResult(payload.interviewId, {
        result: payload.result,
        note: payload.note,
      }),
    );
  } catch {
    return recordFallbackAdminInterviewResult(payload);
  }
}
