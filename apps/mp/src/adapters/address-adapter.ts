import { fetchMiniappAddress, saveMiniappAddress, type MiniappAddressContract } from './miniapp-preference-api';
import { readMiniappSessionSubject } from './miniapp-session';
import type { RuntimeStateCopy } from '@/types/models';

const ADDRESS_STORAGE_KEY_PREFIX = 'ny-miniapp-primary-address';
const MAX_ADDRESS_TEXT_LENGTH = 200;
const MAX_ADDRESS_FIELD_LENGTH = 32;
const LONGITUDE_PATTERN = /^-?(?:180(?:\.0+)?|(?:1[0-7]\d|[1-9]?\d)(?:\.\d+)?)$/;
const LATITUDE_PATTERN = /^-?(?:90(?:\.0+)?|(?:[1-8]?\d)(?:\.\d+)?)$/;

export interface AddressFormValue {
  province: string;
  city: string;
  district: string;
  detailAddress: string;
  summaryAddress: string;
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

const addressApiSeam = {
  fetch: fetchMiniappAddress,
  save: saveMiniappAddress
};

function getAddressStorageKey() {
  const subject = readMiniappSessionSubject();
  return subject ? `${ADDRESS_STORAGE_KEY_PREFIX}:${subject}` : undefined;
}

export function loadPrimaryAddress() {
  const storageKey = getAddressStorageKey();
  if (!storageKey) {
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

  const raw = uni.getStorageSync(storageKey);
  const stored = raw && typeof raw === 'object' ? raw as Partial<AddressFormValue> : {};
  const legacySummary = typeof (stored as { addressText?: unknown }).addressText === 'string'
    ? (stored as { addressText: string }).addressText
    : '';
  return {
    province: stored?.province ?? '',
    city: stored?.city ?? '',
    district: stored?.district ?? '',
    detailAddress: stored?.detailAddress ?? '',
    summaryAddress: stored?.summaryAddress ?? legacySummary,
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

function mergeStructuredAddressFields(
  input: Pick<AddressFormValue, 'province' | 'city' | 'district' | 'detailAddress' | 'summaryAddress'> | undefined,
  response: MiniappAddressContract
) {
  if (!input || input.summaryAddress.trim() !== response.address.trim()) {
    return {
      province: '',
      city: '',
      district: '',
      detailAddress: '',
      summaryAddress: response.address
    };
  }

  return {
    province: input.province,
    city: input.city,
    district: input.district,
    detailAddress: input.detailAddress,
    summaryAddress: input.summaryAddress
  };
}

async function syncPrimaryAddressFromApi(structuredAddress?: Pick<AddressFormValue, 'province' | 'city' | 'district' | 'detailAddress' | 'summaryAddress'>) {
  const response = await addressApiSeam.fetch();
  const structuredFields = mergeStructuredAddressFields(structuredAddress, response);
  const value = {
    ...structuredFields,
    longitude: response.longitude,
    latitude: response.latitude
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

function normalizeAddressField(value: string, label: '省' | '市' | '区县', required = true) {
  const normalized = value.trim();
  if (!normalized) {
    if (required) {
      throw new Error(`请输入${label}`);
    }
    return '';
  }

  if (normalized.length > MAX_ADDRESS_FIELD_LENGTH) {
    throw new Error(`${label}最多填写 ${MAX_ADDRESS_FIELD_LENGTH} 个字`);
  }

  return normalized;
}

function normalizeDetailAddress(value: string) {
  const normalized = value.trim();
  if (!normalized) {
    throw new Error('请输入详细地址');
  }

  if (normalized.length > MAX_ADDRESS_TEXT_LENGTH) {
    throw new Error(`详细地址最多填写 ${MAX_ADDRESS_TEXT_LENGTH} 个字`);
  }

  return normalized;
}

export function composeStructuredAddress(input: Pick<AddressFormValue, 'province' | 'city' | 'district' | 'detailAddress'>) {
  return [input.province.trim(), input.city.trim(), input.district.trim(), input.detailAddress.trim()].filter(Boolean).join('');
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
    return await syncPrimaryAddressFromApi(loadPrimaryAddress());
  } catch (error) {
    if (!shouldUseStoredAddress(error)) {
      throw error;
    }
    return loadPrimaryAddress();
  }
}

export async function readPrimaryAddressWithState(): Promise<LoadablePrimaryAddressViewModel> {
  try {
    const localAddress = loadPrimaryAddress();
    return {
      data: await syncPrimaryAddressFromApi(localAddress),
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
  const province = normalizeAddressField(input.province, '省');
  const city = normalizeAddressField(input.city, '市');
  const district = normalizeAddressField(input.district, '区县');
  const detailAddress = normalizeDetailAddress(input.detailAddress);
  const summaryAddress = composeStructuredAddress({ province, city, district, detailAddress });

  const longitude = normalizeCoordinate(input.longitude, '经度', LONGITUDE_PATTERN);
  const latitude = normalizeCoordinate(input.latitude, '纬度', LATITUDE_PATTERN);

  const value: AddressFormValue = {
    province,
    city,
    district,
    detailAddress,
    summaryAddress,
    longitude,
    latitude
  };

  const payload: MiniappAddressContract = {
    address: value.summaryAddress,
    longitude: value.longitude,
    latitude: value.latitude
  };

  await addressApiSeam.save(payload);

  return syncPrimaryAddressFromApi(value);
}

export function getNearbyJobDependencyState(): NearbyJobDependencyState {
  const address = loadPrimaryAddress();
  if (!address.summaryAddress.trim()) {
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
  hasValidNearbyCoordinates,
  normalizeAddressField,
  normalizeDetailAddress,
  composeStructuredAddress,
  mergeStructuredAddressFields,
  addressApiSeam
};
