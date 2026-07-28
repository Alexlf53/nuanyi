import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';

const MINIAPP_PROFILE_ADDRESS_PATH = '/api/v1/miniapp/profile/address';

interface MiniappApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: { message?: string };
}

export interface MiniappAddressDto {
  address: string;
  longitude?: number | string;
  latitude?: number | string;
  province?: string;
  city?: string;
  district?: string;
  detailAddress?: string;
}

export interface MiniappAddressContract {
  address: string;
  longitude: string;
  latitude: string;
  province: string;
  city: string;
  district: string;
  detailAddress: string;
}

function unwrap<T>(input: MiniappApiEnvelope<T> | T, fallbackTitle: string): T {
  if (typeof input === 'object' && input !== null && 'success' in input) {
    if (input.success === false) {
      throw new Error(input.error?.message || fallbackTitle);
    }
    return input.data as T;
  }
  return input as T;
}

function normalizeCoordinate(value: number | string | undefined) {
  return value === undefined || value === null ? '' : String(value);
}

export function normalizeMiniappAddressContract(input: MiniappAddressDto): MiniappAddressContract {
  return {
    address: input.address ?? '',
    longitude: normalizeCoordinate(input.longitude),
    latitude: normalizeCoordinate(input.latitude),
    province: input.province ?? '',
    city: input.city ?? '',
    district: input.district ?? '',
    detailAddress: input.detailAddress ?? '',
  };
}

export function createMiniappAddressPayload(input: MiniappAddressContract): MiniappAddressDto {
  return {
    address: input.address,
    longitude: input.longitude ? Number(input.longitude) : undefined,
    latitude: input.latitude ? Number(input.latitude) : undefined,
    province: input.province,
    city: input.city,
    district: input.district,
    detailAddress: input.detailAddress,
  };
}

export const __miniappAddressContractTestSeams = { normalizeMiniappAddressContract, createMiniappAddressPayload };

export async function fetchMiniappAddress() {
  const response = await mpRequest<MiniappApiEnvelope<MiniappAddressDto | null> | MiniappAddressDto | null>({
    path: MINIAPP_PROFILE_ADDRESS_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '住址加载失败',
  });
  const address = unwrap(response, '住址加载失败');
  return address === null ? undefined : normalizeMiniappAddressContract(address);
}

export async function saveMiniappAddress(data: MiniappAddressContract) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappAddressDto> | MiniappAddressDto>({
    path: MINIAPP_PROFILE_ADDRESS_PATH,
    auth: 'protected',
    method: 'PUT',
    data: createMiniappAddressPayload(data),
    header: createMiniappSessionHeader(),
    errorTitle: '住址保存失败',
  });
  return normalizeMiniappAddressContract(unwrap(response, '住址保存失败'));
}
