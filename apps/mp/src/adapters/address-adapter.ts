const ADDRESS_STORAGE_KEY = 'ny-miniapp-primary-address';
import { fetchMiniappAddress, saveMiniappAddress } from './miniapp-preference-api';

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

function writeLocalAddress(value: AddressFormValue) {
  uni.setStorageSync(ADDRESS_STORAGE_KEY, value);
}

function shouldUseLocalFallback(error: unknown) {
  return error instanceof Error && /住址/.test(error.message);
}

export async function readPrimaryAddress() {
  try {
    const response = await fetchMiniappAddress();
    const value = {
      addressText: response.address ?? '',
      longitude: response.longitude === undefined ? '' : String(response.longitude),
      latitude: response.latitude === undefined ? '' : String(response.latitude)
    };
    writeLocalAddress(value);
    return value;
  } catch (error) {
    if (!shouldUseLocalFallback(error)) {
      throw error;
    }
    return loadPrimaryAddress();
  }
}

export async function savePrimaryAddress(input: AddressFormValue) {
  const addressText = input.addressText.trim();
  if (!addressText) {
    throw new Error('请输入住址');
  }

  const value = {
    addressText,
    longitude: input.longitude.trim(),
    latitude: input.latitude.trim()
  };

  try {
    const response = await saveMiniappAddress({
      address: value.addressText,
      longitude: value.longitude,
      latitude: value.latitude
    });
    const saved = {
      addressText: response.address ?? value.addressText,
      longitude: response.longitude === undefined ? value.longitude : String(response.longitude),
      latitude: response.latitude === undefined ? value.latitude : String(response.latitude)
    };
    writeLocalAddress(saved);
    return saved;
  } catch (error) {
    if (!shouldUseLocalFallback(error)) {
      throw error;
    }
  }

  writeLocalAddress(value);
  return value;
}
