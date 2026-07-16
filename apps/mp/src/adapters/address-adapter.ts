import { fetchMiniappAddress, saveMiniappAddress } from './miniapp-preference-api';
import { readMiniappSessionSubject } from './miniapp-session';
import type { RuntimeStateCopy } from '@/types/models';

const ADDRESS_STORAGE_KEY_PREFIX = 'ny-miniapp-primary-address';
const MAX_ADDRESS_TEXT_LENGTH = 200;
const LONGITUDE_PATTERN = /^-?(?:180(?:\.0+)?|(?:1[0-7]\d|[1-9]?\d)(?:\.\d+)?)$/;
const LATITUDE_PATTERN = /^-?(?:90(?:\.0+)?|(?:[1-8]?\d)(?:\.\d+)?)$/;

export interface AddressFormValue {
  addressText: string;
  longitude: string;
  latitude: string;
}

export interface LoadablePrimaryAddressViewModel {
  data?: AddressFormValue;
  source: 'api' | 'fallback' | 'error';
  runtimeCopy?: RuntimeStateCopy;
}

export interface NearbyJobDependencyState {
  state: 'missing-address' | 'missing-coordinates' | 'ready';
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

function createAddressReadErrorRuntimeCopy(description: string): RuntimeStateCopy {
  return {
    state: 'error',
    title: '住址暂不可用',
    description,
    actionText: '重试'
  };
}

function normalizeCoordinate(value: string, label: '经度' | '纬度', pattern: RegExp) {
  const normalized = value.trim();
  if (!normalized) {
    return '';
  }

  if (!pattern.test(normalized)) {
    throw new Error(`${label}格式不正确`);
  }

  return normalized;
}

function hasValidNearbyCoordinates(value: AddressFormValue) {
  try {
    return Boolean(
      normalizeCoordinate(value.longitude, '经度', LONGITUDE_PATTERN)
      && normalizeCoordinate(value.latitude, '纬度', LATITUDE_PATTERN)
    );
  } catch {
    return false;
  }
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

export async function readPrimaryAddressWithState(): Promise<LoadablePrimaryAddressViewModel> {
  try {
    return {
      data: await syncPrimaryAddressFromApi(),
      source: 'api'
    };
  } catch (error) {
    if (shouldUseStoredAddress(error)) {
      return {
        source: 'fallback',
        data: loadPrimaryAddress()
      };
    }

    return {
      source: 'error',
      runtimeCopy: createAddressReadErrorRuntimeCopy(error instanceof Error ? error.message : '当前无法读取住址信息，请稍后重试。')
    };
  }
}

export async function savePrimaryAddress(input: AddressFormValue) {
  const addressText = input.addressText.trim();
  if (!addressText) {
    throw new Error('请输入住址');
  }

  if (addressText.length > MAX_ADDRESS_TEXT_LENGTH) {
    throw new Error(`住址最多填写 ${MAX_ADDRESS_TEXT_LENGTH} 个字`);
  }

  const longitude = normalizeCoordinate(input.longitude, '经度', LONGITUDE_PATTERN);
  const latitude = normalizeCoordinate(input.latitude, '纬度', LATITUDE_PATTERN);

  const value = {
    addressText,
    longitude,
    latitude
  };

  await saveMiniappAddress({
    address: value.addressText,
    longitude: value.longitude,
    latitude: value.latitude
  });

  return syncPrimaryAddressFromApi();
}

export function getNearbyJobDependencyState(): NearbyJobDependencyState {
  const address = loadPrimaryAddress();
  if (!address.addressText.trim()) {
    return { state: 'missing-address' };
  }

  if (!hasValidNearbyCoordinates(address)) {
    return { state: 'missing-coordinates' };
  }

  return { state: 'ready' };
}

export const __addressStorageTestSeams = {
  getAddressStorageKey,
  loadPrimaryAddress,
  writeLocalAddress,
  normalizeCoordinate,
  hasValidNearbyCoordinates
};
