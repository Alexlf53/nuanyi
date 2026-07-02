import {
  mapMiniappJobDetailResponse,
  mapMiniappJobListResponse,
  type MiniappJobDetailResponse,
  type MiniappJobDto,
  type MiniappJobListResponse
} from './miniapp-job-mapper';
import { mpRequest } from './mp-request';

export interface MiniappJobListQuery {
  page?: number;
  pageSize?: number;
  keyword?: string;
  city?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
}

export {
  mapMiniappJob,
  mapMiniappJobDetailResponse,
  mapMiniappJobListResponse,
  type MiniappJobDetailResponse,
  type MiniappJobDto,
  type MiniappJobListResponse
} from './miniapp-job-mapper';

export async function fetchMiniappJobs(query: MiniappJobListQuery = {}) {
  const response = await mpRequest<MiniappJobListResponse>({
    path: '/api/v1/miniapp/jobs',
    data: {
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 20,
      keyword: query.keyword,
      city: query.city,
      experienceRequirement: query.experienceRequirement,
      educationRequirement: query.educationRequirement
    },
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
