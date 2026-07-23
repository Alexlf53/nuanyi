import type {
  AdministrativeDivisionDto,
  AdministrativeDivisionListDto,
} from '@nuanyi/shared-kernel';
import { mpRequest } from './mp-request';

const ADMINISTRATIVE_DIVISIONS_PATH = '/api/v1/dictionaries/administrative-divisions';

interface AdministrativeDivisionApiEnvelope {
  success?: boolean;
  data?: AdministrativeDivisionListDto;
  error?: {
    message?: string;
  };
}

function unwrapAdministrativeDivisions(response: AdministrativeDivisionApiEnvelope): AdministrativeDivisionListDto {
  if (response.success === false) {
    throw new Error(response.error?.message || '行政区划加载失败');
  }

  if (!response.data) {
    throw new Error('行政区划响应无效');
  }

  return response.data;
}

export async function listMiniappAdministrativeDivisions(parentCode?: string): Promise<AdministrativeDivisionDto[]> {
  const normalizedParentCode = parentCode?.trim();
  const response = await mpRequest<AdministrativeDivisionApiEnvelope>({
    path: ADMINISTRATIVE_DIVISIONS_PATH,
    auth: 'anonymous',
    data: normalizedParentCode ? { parentCode: normalizedParentCode } : undefined,
    errorTitle: '行政区划加载失败',
    preserveErrorMessage: true,
  });

  return unwrapAdministrativeDivisions(response).items;
}
