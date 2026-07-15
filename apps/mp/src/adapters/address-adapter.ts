import { fetchMiniappAddress, saveMiniappAddress } from './miniapp-preference-api';
import { readMiniappSessionSubject } from './miniapp-session';

const ADDRESS_STORAGE_KEY_PREFIX = 'ny-miniapp-primary-address';

export interface AddressFormValue {
  addressText: string;
  longitude: string;
  latitude: string;
}

function getAddressStorageKey() {
  const subject = readMiniappSessionSubject();
  return subject ? `${ADDRESS_STORAGE_KEY_PREFIX}:${subject}` : undefined;
}

export function loadPrimaryAddress() {
  const storageKey = getAddressStorageKey();
  if (!storageKey) {
    return {
      addressText: '',
      longitude: '',
      latitude: ''
    };
  }

  const raw = uni.getStorageSync(storageKey);
  const stored = raw && typeof raw === 'object' ? raw as Partial<AddressFormValue> : {};
  return {
    addressText: stored?.addressText ?? '',
    longitude: stored?.longitude ?? '',
    latitude: stored?.latitude ?? ''
  };
}

function writeLocalAddress(value: AddressFormValue) {
  const storageKey = getAddressStorageKey();
  if (!storageKey) {
    return;
  }

  uni.setStorageSync(storageKey, value);
}

async function syncPrimaryAddressFromApi() {
  const response = await fetchMiniappAddress();
  const value = {
    addressText: response.address ?? '',
    longitude: response.longitude === undefined ? '' : String(response.longitude),
    latitude: response.latitude === undefined ? '' : String(response.latitude)
  };
  writeLocalAddress(value);
  return value;
}

function shouldUseStoredAddress(error: unknown) {
  return error instanceof Error && /住址/.test(error.message);
}

export async function readPrimaryAddress() {
  try {
    return await syncPrimaryAddressFromApi();
  } catch (error) {
    if (!shouldUseStoredAddress(error)) {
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

  await saveMiniappAddress({
    address: value.addressText,
    longitude: value.longitude,
    latitude: value.latitude
  });

  return syncPrimaryAddressFromApi();
}
