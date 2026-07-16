import {
  defaultRegisteredAddress,
  defaultRegisteredRegion,
} from '../company/company-onboarding-constants';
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

export function createDefaultEnterpriseJobAddress(): EnterpriseJobAddressOption {
  return {
    id: 'address-registered',
    label: '公司注册地址',
    province: defaultRegisteredRegion[0] ?? '浙江省',
    city: defaultRegisteredRegion[1] ?? '杭州市',
    district: defaultRegisteredRegion[2] ?? '西湖区',
    address: defaultRegisteredAddress,
  };
}

export function createMockEnterpriseJobAddresses(): EnterpriseJobAddressOption[] {
  return [
    createDefaultEnterpriseJobAddress(),
    {
      id: 'address-warehouse',
      label: '滨江办公点',
      province: '浙江省',
      city: '杭州市',
      district: '滨江区',
      address: '杭州市滨江区江南大道 3888 号 2 号楼 3 层',
    },
    {
      id: 'address-remote',
      label: '苏州协作点',
      province: '江苏省',
      city: '苏州市',
      district: '工业园区',
      address: '苏州市工业园区星湖街 328 号 A 座',
    },
  ];
}

export function createEnterpriseJobAddressOption(
  values: EnterpriseJobAddressCreateValues,
): EnterpriseJobAddressOption {
  const [province, city, district] = values.regionPath ?? [];

  return {
    id: `address-${Date.now()}`,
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
