import type { StandardJobCatalogListDto, StandardJobCatalogQueryDto } from '@nuanyi/shared-kernel';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';

const STANDARD_JOB_CATALOG_PATH = '/api/v1/miniapp/job-expectations/standard-jobs';

interface StandardJobCatalogApiEnvelope {
  success?: boolean;
  data?: StandardJobCatalogListDto;
  error?: { message?: string };
}

function unwrapStandardJobCatalog(response: StandardJobCatalogApiEnvelope): StandardJobCatalogListDto {
  if (response.success === false || !response.data) {
    throw new Error(response.error?.message || '职位库加载失败');
  }

  return response.data;
}

export async function listMiniappStandardJobs(query: StandardJobCatalogQueryDto = {}) {
  const response = await mpRequest<StandardJobCatalogApiEnvelope>({
    path: STANDARD_JOB_CATALOG_PATH,
    auth: 'protected',
    data: query,
    header: createMiniappSessionHeader(),
    errorTitle: '职位库加载失败',
    preserveErrorMessage: true,
  });

  return unwrapStandardJobCatalog(response).items;
}

export const __miniappStandardJobCatalogTestSeams = { unwrapStandardJobCatalog };
