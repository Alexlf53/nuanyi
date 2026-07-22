import { getAddressStorageKey, readStructuredAddressCache, writeStructuredAddressCache } from './address-cache';
import { fetchMiniappAddress, saveMiniappAddress, type MiniappAddressContract } from './miniapp-preference-api';
import { readAddressSessionSubject } from './address-session';
import { createEmptyAddressForm, type AddressFormValue, type LoadablePrimaryAddressViewModel } from './address-types';
import type { RuntimeStateCopy } from '@/types/models';

export { type AddressFormValue, type LoadablePrimaryAddressViewModel } from './address-types';

const MAX_ADDRESS_TEXT_LENGTH = 200;
const MAX_ADDRESS_FIELD_LENGTH = 32;
const LONGITUDE_PATTERN = /^-?(?:180(?:\.0+)?|(?:1[0-7]\d|[1-9]?\d)(?:\.\d+)?)$/;
const LATITUDE_PATTERN = /^-?(?:90(?:\.0+)?|(?:[1-8]?\d)(?:\.\d+)?)$/;

export interface NearbyJobDependencyState {
  state: 'missing-address' | 'missing-coordinates' | 'ready';
}

const addressApiSeam = {
  fetch: fetchMiniappAddress,
  save: saveMiniappAddress
};

function createAddressReadErrorRuntimeCopy(description: string): RuntimeStateCopy {
  return {
    state: 'error',
    title: '住址暂不可用',
    description,
    actionText: '重试'
  };
}

function createMissingSessionRuntimeCopy(): RuntimeStateCopy {
  return {
    state: 'error',
    title: '登录状态已失效',
    description: '请重新登录后再读取或保存住址。',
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

function normalizeAddressField(value: string, label: '省' | '市' | '区县') {
  const normalized = value.trim();
  if (!normalized) {
    throw new Error(`请输入${label}`);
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
  return [input.province.trim(), input.city.trim(), input.district.trim(), input.detailAddress.trim()].join('');
}

function mergeStructuredAddressFields(cachedAddress: AddressFormValue | undefined, response: MiniappAddressContract): AddressFormValue {
  const structuredFields = cachedAddress?.summaryAddress.trim() === response.address.trim()
    ? cachedAddress
    : createEmptyAddressForm();

  return {
    ...structuredFields,
    summaryAddress: response.address,
    longitude: response.longitude,
    latitude: response.latitude
  };
}

async function readAddressFromApi(subject: string): Promise<AddressFormValue | undefined> {
  const response = await addressApiSeam.fetch();
  if (!response || !response.address.trim()) {
    return undefined;
  }

  const value = mergeStructuredAddressFields(readStructuredAddressCache(subject), response);
  writeStructuredAddressCache(subject, value);
  return value;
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

function requireAddressSessionSubject() {
  const subject = readAddressSessionSubject();
  if (!subject) {
    throw new Error('登录状态已失效，请重新登录后再试。');
  }
  return subject;
}

export async function readPrimaryAddress(): Promise<AddressFormValue | undefined> {
  return readAddressFromApi(requireAddressSessionSubject());
}

export async function readPrimaryAddressWithState(): Promise<LoadablePrimaryAddressViewModel> {
  const subject = readAddressSessionSubject();
  if (!subject) {
    return {
      source: 'error',
      runtimeCopy: createMissingSessionRuntimeCopy()
    };
  }

  try {
    const data = await readAddressFromApi(subject);
    if (!data) {
      return { source: 'empty' };
    }
    return { source: 'api', data };
  } catch (error) {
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
  const subject = requireAddressSessionSubject();
  const value: AddressFormValue = { province, city, district, detailAddress, summaryAddress, longitude, latitude };
  const payload: MiniappAddressContract = { address: value.summaryAddress, longitude: value.longitude, latitude: value.latitude };

  await addressApiSeam.save(payload);
  writeStructuredAddressCache(subject, value);
  const saved = await readAddressFromApi(subject);
  if (!saved) {
    throw new Error('住址保存后未读取到有效地址，请稍后重试。');
  }
  return saved;
}

export function getNearbyJobDependencyState(): NearbyJobDependencyState {
  const subject = readAddressSessionSubject();
  if (!subject) {
    return { state: 'missing-address' };
  }

  const address = readStructuredAddressCache(subject);
  if (!address?.summaryAddress.trim()) {
    return { state: 'missing-address' };
  }

  return hasValidNearbyCoordinates(address)
    ? { state: 'ready' }
    : { state: 'missing-coordinates' };
}

export const __addressStorageTestSeams = {
  getAddressStorageKey,
  readStructuredAddressCache,
  writeStructuredAddressCache,
  normalizeCoordinate,
  hasValidNearbyCoordinates,
  normalizeAddressField,
  normalizeDetailAddress,
  composeStructuredAddress,
  mergeStructuredAddressFields,
  addressApiSeam
};
