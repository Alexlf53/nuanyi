import type { JobCatalogLeafSearchDto, JobCatalogTreeDto } from '@nuanyi/shared-kernel';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';

const MINIAPP_JOB_CATALOG_TREE_PATH = '/api/v1/miniapp/job-catalog/tree';
const MINIAPP_JOB_CATALOG_LEAVES_PATH = '/api/v1/miniapp/job-catalog/leaves';

interface MiniappApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: { message?: string };
}

export interface MiniappJobCatalogLeavesQuery {
  keyword?: string;
  level1Name?: string;
  level2Name?: string;
  page?: number;
  pageSize?: number;
}

function unwrap<T>(response: MiniappApiEnvelope<T>, errorTitle: string): T {
  if (response.success === false || !response.data) {
    throw new Error(response.error?.message || errorTitle);
  }
  return response.data;
}

export async function fetchMiniappJobCatalogTree() {
  const response = await mpRequest<MiniappApiEnvelope<JobCatalogTreeDto>>({
    path: MINIAPP_JOB_CATALOG_TREE_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '职位库加载失败',
    preserveErrorMessage: true,
  });
  return unwrap(response, '职位库加载失败');
}

export async function searchMiniappJobCatalogLeaves(query: MiniappJobCatalogLeavesQuery) {
  const response = await mpRequest<MiniappApiEnvelope<JobCatalogLeafSearchDto>>({
    path: MINIAPP_JOB_CATALOG_LEAVES_PATH,
    auth: 'protected',
    data: query,
    header: createMiniappSessionHeader(),
    errorTitle: '职位搜索失败',
    preserveErrorMessage: true,
  });
  return unwrap(response, '职位搜索失败');
}

export const __miniappJobCatalogTestSeams = { unwrap };
