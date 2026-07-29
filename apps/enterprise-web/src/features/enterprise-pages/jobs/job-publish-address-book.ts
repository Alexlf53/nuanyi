import type { EnterpriseJobRecord } from './job-contract';

export interface EnterpriseJobAddressOption {
  id: string;
  label: string;
  province: string;
  city: string;
  district: string;
  address: string;
  latitude?: number;
  longitude?: number;
}

export interface EnterpriseJobAddressCreateValues {
  label: string;
  regionPath?: string[];
  address: string;
}

export function createEnterpriseJobAddressFromRegisteredAddress(input: {
  registeredRegion: string[];
  address: string;
}): EnterpriseJobAddressOption {
  const [province, city, district] = input.registeredRegion;

  return {
    id: 'company-registered-address',
    label: '公司注册地址',
    province,
    city,
    district,
    address: input.address.trim(),
  };
}

export function createEnterpriseJobAddressOption(
  values: EnterpriseJobAddressCreateValues,
  id = `address-${Date.now()}`,
): EnterpriseJobAddressOption {
  const [province, city, district] = values.regionPath ?? [];

  return {
    id,
    label: values.label.trim(),
    province: province?.trim() || '待填写省份',
    city: city?.trim() || '待填写城市',
    district: district?.trim() || '待填写区县',
    address: values.address.trim(),
  };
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
