import {
  mapMiniappJobDetailResponse,
  mapMiniappJobListPageResponse,
  mapMiniappJobListResponse,
  type MiniappJobDetailResponse,
  type MiniappJobDto,
  type MiniappJobListPageViewModel,
  type MiniappJobListResponse
} from './miniapp-job-mapper';
import { buildMiniappJobListRequestData, type MiniappJobListQuery } from './miniapp-job-list-query';
import { mpRequest } from './mp-request';

export {
  mapMiniappJob,
  mapMiniappJobDetailResponse,
  mapMiniappJobListPageResponse,
  mapMiniappJobListResponse,
  type MiniappJobDetailResponse,
  type MiniappJobDto,
  type MiniappJobListPageViewModel,
  type MiniappJobListResponse
} from './miniapp-job-mapper';
export type { MiniappJobListQuery } from './miniapp-job-list-query';

export async function fetchMiniappJobPage(query: MiniappJobListQuery = {}): Promise<MiniappJobListPageViewModel> {
  const response = await mpRequest<MiniappJobListResponse>({
    path: '/api/v1/miniapp/jobs',
    data: buildMiniappJobListRequestData(query),
    errorTitle: '职位加载失败'
  });

  return mapMiniappJobListPageResponse(response);
}

export async function fetchMiniappJobs(query: MiniappJobListQuery = {}) {
  const response = await mpRequest<MiniappJobListResponse>({
    path: '/api/v1/miniapp/jobs',
    data: buildMiniappJobListRequestData(query),
    errorTitle: '职位加载失败'
  });

  return mapMiniappJobListResponse(response);
}

export async function fetchMiniappJobDetail(jobId: string) {
  const response = await mpRequest<MiniappJobDetailResponse | MiniappJobDto>({
    path: `/api/v1/miniapp/jobs/${encodeURIComponent(jobId)}`,
    errorTitle: '职位详情加载失败'
  });

  return mapMiniappJobDetailResponse(response);
}
