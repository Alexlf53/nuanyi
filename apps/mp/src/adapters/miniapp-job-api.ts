import {
  mapMiniappJobDetailResponse,
  mapMiniappJobListPageResponse,
  type MiniappJobDto,
  type MiniappJobPageDto,
  type MiniappJobListPageViewModel,
} from './miniapp-job-mapper';
import { buildMiniappJobListRequestData, type MiniappJobListQuery } from './miniapp-job-list-query';
import { createMiniappSessionHeader, hasMiniappSession } from './miniapp-session';
import { mpRequestData } from './mp-request';

export {
  mapMiniappJob,
  mapMiniappJobDetailResponse,
  mapMiniappJobListPageResponse,
  type MiniappJobDto,
  type MiniappJobPageDto,
  type MiniappJobListPageViewModel,
} from './miniapp-job-mapper';
export type { MiniappJobListQuery } from './miniapp-job-list-query';

export async function fetchMiniappJobPage(query: MiniappJobListQuery = {}): Promise<MiniappJobListPageViewModel> {
  const page = await mpRequestData<MiniappJobPageDto>({
    path: '/api/v1/miniapp/jobs',
    auth: 'anonymous',
    header: hasMiniappSession() ? createMiniappSessionHeader() : undefined,
    data: buildMiniappJobListRequestData(query),
    errorTitle: '职位加载失败',
    preserveErrorMessage: true
  });

  return mapMiniappJobListPageResponse(page);
}

export async function fetchMiniappJobDetail(jobId: string) {
  const sessionHeader = hasMiniappSession() ? createMiniappSessionHeader() : undefined;
  const job = await mpRequestData<MiniappJobDto>({
    path: `/api/v1/miniapp/jobs/${encodeURIComponent(jobId)}`,
    auth: sessionHeader ? 'protected' : 'anonymous',
    header: sessionHeader,
    errorTitle: '职位详情加载失败'
  });

  return mapMiniappJobDetailResponse(job);
}
