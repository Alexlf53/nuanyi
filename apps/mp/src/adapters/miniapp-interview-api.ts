import {
  mapMiniappInterviewDetailResponse,
  mapMiniappInterviewListResponse,
  type MiniappInterviewDetailResponse,
  type MiniappInterviewListResponse
} from './miniapp-interview-mapper';
import { mpRequest } from './mp-request';

export interface MiniappInterviewListQuery {
  page?: number;
  pageSize?: number;
  status?: string;
  keyword?: string;
}

export {
  createApplicationRecordFromInterview,
  mapMiniappInterview,
  mapMiniappInterviewDetailResponse,
  mapMiniappInterviewListResponse,
  mergeApplicationRecordWithInterview,
  type MiniappInterviewDetailResponse,
  type MiniappInterviewDto,
  type MiniappInterviewListResponse,
  type MiniappInterviewViewModel
} from './miniapp-interview-mapper';

const MINIAPP_INTERVIEWS_PATH = '/api/v1/miniapp/interviews';

export async function fetchMiniappInterviews(query: MiniappInterviewListQuery = {}) {
  const response = await mpRequest<MiniappInterviewListResponse>({
    path: MINIAPP_INTERVIEWS_PATH,
    data: {
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 20,
      status: query.status,
      keyword: query.keyword
    },
    errorTitle: '面试进展加载失败'
  });

  return mapMiniappInterviewListResponse(response);
}

export async function fetchMiniappInterviewDetail(interviewId: string) {
  const response = await mpRequest<MiniappInterviewDetailResponse>({
    path: `/api/v1/miniapp/interviews/${encodeURIComponent(interviewId)}`,
    errorTitle: '面试详情加载失败'
  });

  return mapMiniappInterviewDetailResponse(response);
}
