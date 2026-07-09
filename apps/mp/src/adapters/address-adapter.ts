const ADDRESS_STORAGE_KEY = 'ny-miniapp-primary-address';

export interface AddressFormValue {
  addressText: string;
  longitude: string;
  latitude: string;
}

export function loadPrimaryAddress() {
  const raw = uni.getStorageSync(ADDRESS_STORAGE_KEY);
  const stored = raw && typeof raw === 'object' ? raw as Partial<AddressFormValue> : {};
  return {
    addressText: stored?.addressText ?? '',
    longitude: stored?.longitude ?? '',
    latitude: stored?.latitude ?? ''
  };
}

export function savePrimaryAddress(input: AddressFormValue) {
  const addressText = input.addressText.trim();
  if (!addressText) {
    throw new Error('请输入住址');
  }

  const value = {
    addressText,
    longitude: input.longitude.trim(),
    latitude: input.latitude.trim()
  };
  uni.setStorageSync(ADDRESS_STORAGE_KEY, value);
  return value;
}
