import type { RuntimeStateCopy } from '@/types/models';

export interface AddressFormValue {
  province: string;
  city: string;
  district: string;
  detailAddress: string;
  summaryAddress: string;
  longitude: string;
  latitude: string;
}

export type LoadablePrimaryAddressViewModel =
  | { source: 'api'; data: AddressFormValue }
  | { source: 'empty' }
  | { source: 'error'; runtimeCopy: RuntimeStateCopy };

export function createEmptyAddressForm(): AddressFormValue {
  return {
    province: '',
    city: '',
    district: '',
    detailAddress: '',
    summaryAddress: '',
    longitude: '',
    latitude: ''
  };
}
