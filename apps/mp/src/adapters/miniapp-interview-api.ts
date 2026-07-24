import {
  mapMiniappInterviewActionResponse,
  mapMiniappInterviewDetailResponse,
  mapMiniappInterviewListResponse,
  type MiniappInterviewActionResponse,
  type MiniappInterviewDetailResponse,
  type MiniappInterviewListResponse
} from './miniapp-interview-mapper';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';

export interface MiniappInterviewListQuery {
  page?: number;
  pageSize?: number;
  status?: string;
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

export {
  createApplicationRecordFromInterview,
  mapMiniappInterview,
  mapMiniappInterviewActionResponse,
  mapMiniappInterviewDetailResponse,
  mapMiniappInterviewListResponse,
  mergeApplicationRecordWithInterview,
  type MiniappInterviewActionRequestDto,
  type MiniappInterviewActionResponse,
  type MiniappInterviewDetailResponse,
  type MiniappInterviewDto,
  type MiniappInterviewListResponse,
  type MiniappInterviewPageViewModel,
  type MiniappInterviewViewModel
} from './miniapp-interview-mapper';

const MINIAPP_INTERVIEWS_PATH = '/api/v1/miniapp/interviews';
const MINIAPP_INTERVIEW_ACTION_PATHS = {
  accept: (interviewId: string) => `/api/v1/miniapp/interviews/${encodeURIComponent(interviewId)}/actions/accept`,
  reject: (interviewId: string) => `/api/v1/miniapp/interviews/${encodeURIComponent(interviewId)}/actions/reject`
};

export async function fetchMiniappInterviews(query: MiniappInterviewListQuery = {}) {
  const data: Record<string, string | number> = {
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 20,
  };
  if (query.status) data.status = query.status;
  if (query.keyword) data.keyword = query.keyword;
  if (query.startDate) data.startDate = query.startDate;
  if (query.endDate) data.endDate = query.endDate;

  const response = await mpRequest<MiniappInterviewListResponse>({
    path: MINIAPP_INTERVIEWS_PATH,
    auth: 'protected',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '面试进展加载失败',
    preserveErrorMessage: true,
  });

  return mapMiniappInterviewListResponse(response);
}

export async function fetchMiniappInterviewDetail(interviewId: string) {
  const response = await mpRequest<MiniappInterviewDetailResponse>({
    path: `/api/v1/miniapp/interviews/${encodeURIComponent(interviewId)}`,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '面试详情加载失败'
  });

  return mapMiniappInterviewDetailResponse(response);
}

async function submitMiniappInterviewAction(interviewId: string, action: 'accept' | 'reject') {
  const response = await mpRequest<MiniappInterviewActionResponse>({
    path: MINIAPP_INTERVIEW_ACTION_PATHS[action](interviewId),
    auth: 'protected',
    method: 'POST',
    data: {},
    header: createMiniappSessionHeader(),
    errorTitle: action === 'accept' ? '接受面试失败' : '拒绝面试失败'
  });

  return mapMiniappInterviewActionResponse(response);
}

export async function acceptMiniappInterview(interviewId: string) {
  return submitMiniappInterviewAction(interviewId, 'accept');
}

export async function rejectMiniappInterview(interviewId: string) {
  return submitMiniappInterviewAction(interviewId, 'reject');
}
