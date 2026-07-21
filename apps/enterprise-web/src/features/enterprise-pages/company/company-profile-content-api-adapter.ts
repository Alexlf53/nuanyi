import type {
  CompanyProfileContentDto,
  UpdateCompanyProfileContentRequestDto,
} from '@nuanyi/shared-kernel';

import { requestEnterpriseApiData } from '../../enterprise-session/enterprise-api-transport';

const endpoint = '/enterprise/company/profile/content';
const fallbackMessage = '公司内容暂不可用，请稍后重试。';

export function getCompanyProfileContent() {
  return requestEnterpriseApiData<CompanyProfileContentDto>(endpoint, {
    method: 'GET',
    cache: 'no-store',
    fallbackMessage,
  });
}

export function updateCompanyProfileContent(
  input: UpdateCompanyProfileContentRequestDto,
  fallbackMessage = '保存公司内容失败，请检查填写内容后重试。',
) {
  return requestEnterpriseApiData<CompanyProfileContentDto>(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(input),
    fallbackMessage,
  });
}
