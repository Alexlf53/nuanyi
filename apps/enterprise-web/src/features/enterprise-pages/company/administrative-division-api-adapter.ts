import type { AdministrativeDivisionListDto } from '@nuanyi/shared-kernel';

import { requestEnterpriseApiData } from '../../enterprise-session/enterprise-api-transport';

const divisionCache = new Map<string, Promise<AdministrativeDivisionListDto>>();

export function getAdministrativeDivisions(parentCode?: string) {
  const cacheKey = parentCode ?? 'root';
  const cached = divisionCache.get(cacheKey);
  if (cached) return cached;
  const query = parentCode ? `?parentCode=${encodeURIComponent(parentCode)}` : '';
  const request = requestEnterpriseApiData<AdministrativeDivisionListDto>(`/dictionaries/administrative-divisions${query}`, {
    method: 'GET', cache: 'no-store', fallbackMessage: '行政区划加载失败，请稍后重试。',
  });
  divisionCache.set(cacheKey, request);
  void request.catch(() => divisionCache.delete(cacheKey));
  return request;
}
