import type {
  EnterpriseJobAddressDto,
  EnterpriseJobAddressListDto,
  SaveEnterpriseJobAddressRequestDto,
} from '@nuanyi/shared-kernel';

import type { EnterpriseJobAddressCreateValues, EnterpriseJobAddressOption } from './job-publish-address-book';
import type { EnterpriseJobSessionContext } from './job-contract';
import { requestEnterpriseJobApi } from './job-api-client';

export async function listEnterpriseJobAddressesFromApi(
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobAddressOption[]> {
  const data = await requestEnterpriseJobApi<EnterpriseJobAddressListDto>('/enterprise/job-addresses', {
    method: 'GET',
    cache: 'no-store',
    sessionContext,
  });
  return data.items;
}

export async function saveEnterpriseJobAddressFromApi(
  values: EnterpriseJobAddressCreateValues,
  addressId: string | undefined,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobAddressOption> {
  const body: SaveEnterpriseJobAddressRequestDto = {
    label: values.label,
    regionPath: values.regionPath ?? [],
    address: values.address,
  };
  const path = addressId ? `/enterprise/job-addresses/${encodeURIComponent(addressId)}` : '/enterprise/job-addresses';
  return requestEnterpriseJobApi<EnterpriseJobAddressDto>(path, {
    method: addressId ? 'PUT' : 'POST',
    body: JSON.stringify(body),
    sessionContext,
  });
}

export async function deleteEnterpriseJobAddressFromApi(
  addressId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<void> {
  await requestEnterpriseJobApi(`/enterprise/job-addresses/${encodeURIComponent(addressId)}`, {
    method: 'DELETE',
    sessionContext,
  });
}
