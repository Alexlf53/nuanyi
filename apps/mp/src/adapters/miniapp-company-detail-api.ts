import type { PublicCompanyDetailContentDto } from '@nuanyi/shared-kernel';
import { mpRequest } from './mp-request';

export interface MiniappApiEnvelope<T> {
  success?: boolean;
  data?: T;
}

export async function fetchMiniappCompanyDetail(companyId: string): Promise<PublicCompanyDetailContentDto> {
  const normalizedCompanyId = companyId.trim();
  if (!normalizedCompanyId) {
    throw new Error('企业标识无效');
  }

  const response = await mpRequest<MiniappApiEnvelope<PublicCompanyDetailContentDto>>({
    path: `/api/v1/miniapp/companies/${encodeURIComponent(normalizedCompanyId)}`,
    auth: 'anonymous',
    errorTitle: '公司资料加载失败',
    preserveErrorMessage: true,
  });

  if (!response.data) {
    throw new Error('公司资料响应无效');
  }

  return response.data;
}
