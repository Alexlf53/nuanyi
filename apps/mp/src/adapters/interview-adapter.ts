import { getApplicationDetail } from './application-adapter';
import { isJobApiEnabled } from './mp-config';
import { mergeInterviewRecordsFromApi, upsertInterviewRecord } from './miniapp-application-record-store';
import {
  acceptMiniappInterview,
  fetchMiniappInterviewDetail,
  rejectMiniappInterview
} from './miniapp-interview-api';
import type { ApplicationRecord } from '@/types/models';

export interface InterviewActionResultViewModel {
  data: ApplicationRecord;
  source: 'api' | 'fixture' | 'fallback';
  message: string;
  notice?: string;
}

async function submitInterviewAction(
  applicationId: string | undefined,
  interviewId: string | undefined,
  action: 'accept' | 'reject'
): Promise<InterviewActionResultViewModel> {
  if (!interviewId) {
    return {
      data: getApplicationDetail(applicationId),
      source: 'fallback',
      message: '暂时无法处理',
      notice: '面试记录还没有同步完成，请稍后刷新后再试。'
    };
  }

  if (!isJobApiEnabled()) {
    return {
      data: getApplicationDetail(applicationId),
      source: 'fixture',
      message: '当前环境未连接面试服务',
      notice: '当前环境还没有连到面试服务，请切到 API 数据源后再接受或拒绝面试。'
    };
  }

  try {
    const actionInterview = action === 'accept'
      ? await acceptMiniappInterview(interviewId)
      : await rejectMiniappInterview(interviewId);
    const detailInterview = await fetchMiniappInterviewDetail(actionInterview.interviewId);

    const nextRecord = upsertInterviewRecord(detailInterview);

    return {
      data: nextRecord,
      source: 'api',
      message: action === 'accept' ? '已确认参加面试' : '已拒绝面试邀约'
    };
  } catch {
    return {
      data: getApplicationDetail(applicationId),
      source: 'fallback',
      message: action === 'accept' ? '接受面试失败' : '拒绝面试失败',
      notice: action === 'accept'
        ? '接受面试暂时没有提交成功，请检查网络后重试。'
        : '拒绝面试暂时没有提交成功，请检查网络后重试。'
    };
  }
}

export async function acceptInterviewInvitation(applicationId: string | undefined, interviewId: string | undefined) {
  return submitInterviewAction(applicationId, interviewId, 'accept');
}

export async function rejectInterviewInvitation(applicationId: string | undefined, interviewId: string | undefined) {
  return submitInterviewAction(applicationId, interviewId, 'reject');
}
