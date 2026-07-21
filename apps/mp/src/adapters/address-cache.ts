import type { AddressFormValue } from './address-types';

const ADDRESS_STORAGE_KEY_PREFIX = 'ny-miniapp-primary-address';

export function getAddressStorageKey(subject: string) {
  return `${ADDRESS_STORAGE_KEY_PREFIX}:${subject}`;
}

export function readStructuredAddressCache(subject: string): AddressFormValue | undefined {
  const raw = uni.getStorageSync(getAddressStorageKey(subject));
  if (!raw || typeof raw !== 'object') {
    return undefined;
  }

  const stored = raw as Partial<AddressFormValue>;
  if (typeof stored.summaryAddress !== 'string' || !stored.summaryAddress.trim()) {
    return undefined;
  }

  return {
    province: typeof stored.province === 'string' ? stored.province : '',
    city: typeof stored.city === 'string' ? stored.city : '',
    district: typeof stored.district === 'string' ? stored.district : '',
    detailAddress: typeof stored.detailAddress === 'string' ? stored.detailAddress : '',
    summaryAddress: stored.summaryAddress,
    longitude: typeof stored.longitude === 'string' ? stored.longitude : '',
    latitude: typeof stored.latitude === 'string' ? stored.latitude : ''
  };
}

export function writeStructuredAddressCache(subject: string, value: AddressFormValue) {
  uni.setStorageSync(getAddressStorageKey(subject), value);
}
