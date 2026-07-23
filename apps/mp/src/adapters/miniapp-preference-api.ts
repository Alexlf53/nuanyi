import type { MiniappJobExpectationsDto, MiniappJobExpectationWriteDto } from '@nuanyi/shared-kernel';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';

const MINIAPP_JOB_EXPECTATIONS_PATH = '/api/v1/miniapp/job-expectations';
const MINIAPP_PROFILE_JOB_EXPECTATION_PATH = '/api/v1/miniapp/profile/job-expectation';
const MINIAPP_PROFILE_ADDRESS_PATH = '/api/v1/miniapp/profile/address';

interface MiniappApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

export interface MiniappAddressDto {
  address: string;
  longitude?: number | string;
  latitude?: number | string;
}

export interface MiniappCurrentJobExpectationProfileDto {
  expectationId: string;
  expectedPosition: string;
  expectedCities: string[];
  expectedSalary?: string;
  salaryMode?: 'range' | 'negotiable';
  jobSeekingStatus?: string;
}

export interface SaveMiniappJobExpectationSegmentRequestDto {
  expectedPosition?: string;
  expectedCities?: string[];
  expectedSalary?: string;
  salaryMode?: 'range' | 'negotiable';
  jobSeekingStatus?: string;
}

export interface MiniappAddressContract {
  address: string;
  longitude: string;
  latitude: string;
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

function normalizeMiniappAddressCoordinate(value: number | string | undefined) {
  return value === undefined || value === null ? '' : String(value);
}

function normalizeJobExpectationText(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

export function normalizeMiniappCurrentJobExpectationProfile(input: MiniappCurrentJobExpectationProfileDto): MiniappCurrentJobExpectationProfileDto {
  return {
    expectationId: normalizeJobExpectationText(input.expectationId) ?? '',
    expectedPosition: normalizeJobExpectationText(input.expectedPosition) ?? '',
    expectedCities: Array.isArray(input.expectedCities)
      ? input.expectedCities
        .map((item) => normalizeJobExpectationText(typeof item === 'string' ? item : undefined))
        .filter((item): item is string => Boolean(item))
      : [],
    expectedSalary: normalizeJobExpectationText(input.expectedSalary),
    salaryMode: input.salaryMode === 'range' || input.salaryMode === 'negotiable' ? input.salaryMode : undefined,
    jobSeekingStatus: normalizeJobExpectationText(input.jobSeekingStatus)
  };
}

export function createMiniappProfileJobExpectationPayload(
  input: SaveMiniappJobExpectationSegmentRequestDto
): SaveMiniappJobExpectationSegmentRequestDto {
  const expectedCities = Array.isArray(input.expectedCities)
    ? input.expectedCities
      .map((item) => normalizeJobExpectationText(typeof item === 'string' ? item : undefined))
      .filter((item): item is string => Boolean(item))
    : undefined;

  return {
    expectedPosition: normalizeJobExpectationText(input.expectedPosition),
    expectedCities: expectedCities?.length ? expectedCities : undefined,
    expectedSalary: normalizeJobExpectationText(input.expectedSalary),
    salaryMode: input.salaryMode === 'range' || input.salaryMode === 'negotiable' ? input.salaryMode : undefined,
    jobSeekingStatus: normalizeJobExpectationText(input.jobSeekingStatus)
  };
}

export function normalizeMiniappAddressContract(input: MiniappAddressDto): MiniappAddressContract {
  return {
    address: input.address ?? '',
    longitude: normalizeMiniappAddressCoordinate(input.longitude),
    latitude: normalizeMiniappAddressCoordinate(input.latitude)
  };
}

export function createMiniappAddressPayload(input: MiniappAddressContract): MiniappAddressDto {
  return {
    address: input.address,
    longitude: input.longitude || undefined,
    latitude: input.latitude || undefined
  };
}

export const __miniappAddressContractTestSeams = {
  normalizeMiniappAddressContract,
  createMiniappAddressPayload
};

export const __miniappProfileJobExpectationTestSeams = {
  normalizeMiniappCurrentJobExpectationProfile,
  createMiniappProfileJobExpectationPayload
};

export async function fetchMiniappJobExpectations() {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: MINIAPP_JOB_EXPECTATIONS_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望加载失败'
  });

  return unwrap(response, '求职期望加载失败').items;
}

export async function fetchMiniappProfileJobExpectation() {
  const response = await mpRequest<MiniappApiEnvelope<MiniappCurrentJobExpectationProfileDto> | MiniappCurrentJobExpectationProfileDto>({
    path: MINIAPP_PROFILE_JOB_EXPECTATION_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望加载失败'
  });

  return normalizeMiniappCurrentJobExpectationProfile(unwrap(response, '求职期望加载失败'));
}

export async function saveMiniappProfileJobExpectation(data: SaveMiniappJobExpectationSegmentRequestDto) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappCurrentJobExpectationProfileDto> | MiniappCurrentJobExpectationProfileDto>({
    path: MINIAPP_PROFILE_JOB_EXPECTATION_PATH,
    auth: 'protected',
    method: 'PUT',
    data: createMiniappProfileJobExpectationPayload(data),
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望保存失败'
  });

  return normalizeMiniappCurrentJobExpectationProfile(unwrap(response, '求职期望保存失败'));
}

export async function createMiniappJobExpectation(data: MiniappJobExpectationWriteDto) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: MINIAPP_JOB_EXPECTATIONS_PATH,
    auth: 'protected',
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望保存失败'
  });

  return unwrap(response, '求职期望保存失败').items;
}

export async function updateMiniappJobExpectation(expectationId: string, data: MiniappJobExpectationWriteDto) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: `${MINIAPP_JOB_EXPECTATIONS_PATH}/${encodeURIComponent(expectationId)}`,
    auth: 'protected',
    method: 'PUT',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望保存失败'
  });

  return unwrap(response, '求职期望保存失败').items;
}

export async function deleteMiniappJobExpectation(expectationId: string) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: `${MINIAPP_JOB_EXPECTATIONS_PATH}/${encodeURIComponent(expectationId)}`,
    auth: 'protected',
    method: 'DELETE',
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望删除失败'
  });

  return unwrap(response, '求职期望删除失败').items;
}

export async function setCurrentMiniappJobExpectation(expectationId: string) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: `${MINIAPP_JOB_EXPECTATIONS_PATH}/${encodeURIComponent(expectationId)}/current`,
    auth: 'protected',
    method: 'PUT',
    header: createMiniappSessionHeader(),
    errorTitle: '当前期望设置失败'
  });

  return unwrap(response, '当前期望设置失败').items;
}

export async function fetchMiniappAddress() {
  const response = await mpRequest<MiniappApiEnvelope<MiniappAddressDto | null> | MiniappAddressDto | null>({
    path: MINIAPP_PROFILE_ADDRESS_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '住址加载失败'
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
    errorTitle: '住址保存失败'
  });

  return normalizeMiniappAddressContract(unwrap(response, '住址保存失败'));
}
