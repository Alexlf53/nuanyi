import type { CompanyIndustryListDto } from '@nuanyi/shared-kernel';
import { mpRequest } from './mp-request';

const COMPANY_INDUSTRIES_PATH = '/api/v1/dictionaries/company-industries';

interface CompanyIndustryApiEnvelope {
  success?: boolean;
  data?: CompanyIndustryListDto;
  error?: { message?: string };
}

function unwrapCompanyIndustries(response: CompanyIndustryApiEnvelope): CompanyIndustryListDto {
  if (response.success === false) {
    throw new Error(response.error?.message || '行业字典加载失败');
  }

  if (!response.data || !Array.isArray(response.data.items)) {
    throw new Error('行业字典响应无效');
  }

  return response.data;
}

export async function listMiniappCompanyIndustries() {
  const response = await mpRequest<CompanyIndustryApiEnvelope>({
    path: COMPANY_INDUSTRIES_PATH,
    auth: 'anonymous',
    errorTitle: '行业字典加载失败',
    preserveErrorMessage: true,
  });

  return unwrapCompanyIndustries(response).items;
}

export const __miniappCompanyIndustryTestSeams = { unwrapCompanyIndustries };
