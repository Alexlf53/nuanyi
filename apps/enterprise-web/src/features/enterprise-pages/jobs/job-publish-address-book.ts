import type { EnterpriseJobAddressDto } from '@nuanyi/shared-kernel';

import type { EnterpriseJobRecord } from './job-contract';

export interface EnterpriseJobAddressOption extends EnterpriseJobAddressDto {
  latitude?: number;
  longitude?: number;
}

export interface EnterpriseJobAddressCreateValues {
  label: string;
  regionPath?: string[];
  address: string;
}

export function buildEnterpriseJobAddressFromRecord(
  job: Pick<EnterpriseJobRecord, 'province' | 'city' | 'district' | 'workAddress' | 'title'>,
): EnterpriseJobAddressOption {
  return {
    id: `address-${job.title}-${job.city}-${job.workAddress}`,
    label: `${job.title}工作地址`,
    province: job.province ?? '待填写省份',
    city: job.city,
    district: job.district ?? '待填写区县',
    address: job.workAddress,
    isRegisteredAddress: false,
  };
}

export function mergeEnterpriseJobAddressOptions(
  addresses: EnterpriseJobAddressOption[],
): EnterpriseJobAddressOption[] {
  const seen = new Set<string>();

  return addresses.filter((address) => {
    const key = [
      address.province,
      address.city,
      address.district,
      address.address,
    ].join('|');

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function getDefaultEnterpriseJobAddress(
  addresses: EnterpriseJobAddressOption[],
): EnterpriseJobAddressOption | undefined {
  return addresses.find((address) => address.isRegisteredAddress) ?? addresses[0];
}

export function getEnterpriseJobAddressRegionText(address: EnterpriseJobAddressOption): string {
  return [address.province, address.city, address.district].filter(Boolean).join(' / ');
}

export function getEnterpriseJobAddressSummary(address: EnterpriseJobAddressOption | undefined): string {
  if (!address) {
    return '请先选择工作地址';
  }

  return address.address;
}

export function getEnterpriseJobAddressDetailText(address: EnterpriseJobAddressOption | undefined): string | undefined {
  return address ? getEnterpriseJobAddressRegionText(address) : undefined;
}
