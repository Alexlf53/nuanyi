import { isJobApiEnabled } from './mp-config';
import { mergeInterviewRecordsFromApi } from './miniapp-application-record-store';
import {
  acceptMiniappInterview,
  fetchMiniappInterviewDetail,
  rejectMiniappInterview
} from './miniapp-interview-api';
import {
  fetchMiniappCurrentResume,
  saveMiniappCurrentResume,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-api';
import type { ApplicationRecord } from '@/types/models';
export {
  createApplication,
  getApplicationCheckData,
  getApplicationDetail,
  getRecordData,
  loadApplicationCheckData,
  loadApplicationDetail,
  loadApplicationDetailWithState,
  loadRecordData,
  loadRecordDataWithState,
  precheckApplication,
  type LoadableViewModel,
  type RecordCenterViewModel
} from './application-adapter';
export {
  getJobDetail,
  getJobHomeData,
  loadJobDetail,
  loadJobHomeData,
  type JobHomeViewModel
} from './job-adapter';
export {
  getMessages,
  loadMessages,
  loadMessagesWithState,
  type DataSourceState,
  type MessageCenterViewModel
} from './message-adapter';
export { getProfileOverview } from './profile-adapter';
import { getApplicationDetail } from './application-adapter';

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
      message: '当前为预览数据',
      notice: '当前展示本地预览数据，接受/拒绝动作需要真实登录态和 API 接通后才能提交。'
    };
  }

  try {
    const actionInterview = action === 'accept'
      ? await acceptMiniappInterview(interviewId)
      : await rejectMiniappInterview(interviewId);
    const detailInterview = await fetchMiniappInterviewDetail(actionInterview.interviewId);

    mergeInterviewRecordsFromApi([detailInterview]);

    return {
      data: getApplicationDetail(applicationId),
      source: 'api',
      message: action === 'accept' ? '已接受面试' : '已拒绝面试'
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

export async function loadCurrentResume() {
  return fetchMiniappCurrentResume();
}

export async function saveCurrentResume(data: SaveMiniappResumeRequestDto) {
  return saveMiniappCurrentResume(data);
}
