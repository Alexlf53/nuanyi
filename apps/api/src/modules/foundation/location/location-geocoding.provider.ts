import {
  GatewayTimeoutException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AddressCoordinateDto, DEFAULT_COORDINATE_SYSTEM } from '@nuanyi/shared-kernel';
import { AppConfigService } from '../config/config.service';
import { appendBaiduSn } from './baidu-sn-signature';

type GeocodingProviderKind = 'baidu' | 'mock' | 'disabled';
type GeocodingErrorCode =
  | 'LOCATION_GEOCODING_ADDRESS_NOT_FOUND'
  | 'LOCATION_GEOCODING_PROVIDER_UNCONFIGURED'
  | 'LOCATION_GEOCODING_UPSTREAM_UNAVAILABLE'
  | 'LOCATION_GEOCODING_UPSTREAM_TIMEOUT'
  | 'LOCATION_GEOCODING_QUOTA_EXCEEDED'
  | 'LOCATION_GEOCODING_UPSTREAM_REJECTED'
  | 'LOCATION_GEOCODING_INVALID_RESPONSE';

interface LocationGeocodingRequest {
  address: string;
  city?: string;
}

interface LocationGeocodingResult {
  longitude: number;
  latitude: number;
  coordinateSystem: 'BD-09';
}

interface LocationGeocodingProviderPort {
  readonly kind: GeocodingProviderKind;
  geocode(input: LocationGeocodingRequest): Promise<LocationGeocodingResult>;
}

type MockLocationGeocodingOutcome =
  | { type: 'success'; longitude: number; latitude: number }
  | { type: 'not_found' }
  | { type: 'quota_exceeded' }
  | { type: 'timeout' }
  | { type: 'upstream_unavailable'; message?: string };

type MockLocationGeocodingSeed = {
  address: string;
  city?: string;
  outcome: MockLocationGeocodingOutcome;
};

type MockLocationGeocodingCall = {
  address: string;
  city?: string;
};

const mockLocationGeocodingState = {
  outcomes: new Map<string, MockLocationGeocodingOutcome>(),
  calls: [] as MockLocationGeocodingCall[],
};

export const LOCATION_GEOCODING_PROVIDER = Symbol('LOCATION_GEOCODING_PROVIDER');

export class LocationGeocodingError extends Error {
  constructor(
    readonly code: GeocodingErrorCode,
    message: string,
    readonly details?: Record<string, string | number | boolean | null | undefined>,
  ) {
    super(message);
  }
}

@Injectable()
export class AddressCoordinateResolverService {
  constructor(
    @Inject(LOCATION_GEOCODING_PROVIDER)
    private readonly provider: LocationGeocodingProviderPort,
  ) {}

  isConfigured(): boolean {
    return this.provider.kind !== 'disabled';
  }

  async geocode(storedAddress: string, lookupAddress = storedAddress, city?: string): Promise<AddressCoordinateDto> {
    const normalizedStoredAddress = requireAddress(storedAddress);
    const normalizedLookupAddress = requireAddress(lookupAddress);
    const normalizedCity = city?.trim() || undefined;
    const result = await this.provider.geocode({ address: normalizedLookupAddress, city: normalizedCity });
    return {
      address: normalizedStoredAddress,
      longitude: result.longitude,
      latitude: result.latitude,
      coordinateSystem: DEFAULT_COORDINATE_SYSTEM,
    };
  }
}

export function createLocationGeocodingHttpException(error: unknown): never {
  if (error instanceof LocationGeocodingError) {
    const body = {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    };
    switch (error.code) {
      case 'LOCATION_GEOCODING_ADDRESS_NOT_FOUND':
        throw new NotFoundException(body);
      case 'LOCATION_GEOCODING_UPSTREAM_TIMEOUT':
        throw new GatewayTimeoutException(body);
      default:
        throw new ServiceUnavailableException(body);
    }
  }
  throw error;
}

export function createLocationGeocodingProvider(config: AppConfigService): LocationGeocodingProviderPort {
  switch (config.locationGeocodingProvider) {
    case 'mock':
      return new MockLocationGeocodingProvider();
    case 'baidu':
      return new BaiduLocationGeocodingProvider(config);
    default:
      return new DisabledLocationGeocodingProvider();
  }
}

export function resetMockLocationGeocodingProviderState() {
  mockLocationGeocodingState.outcomes.clear();
  mockLocationGeocodingState.calls = [];
}

export function seedMockLocationGeocodingProviderState(entries: readonly MockLocationGeocodingSeed[]) {
  mockLocationGeocodingState.outcomes.clear();
  for (const entry of entries) {
    mockLocationGeocodingState.outcomes.set(toMockKey(entry.address, entry.city), entry.outcome);
  }
  mockLocationGeocodingState.calls = [];
}

export function getMockLocationGeocodingCalls(): MockLocationGeocodingCall[] {
  return [...mockLocationGeocodingState.calls];
}

class DisabledLocationGeocodingProvider implements LocationGeocodingProviderPort {
  readonly kind = 'disabled' as const;

  async geocode(): Promise<LocationGeocodingResult> {
    throw new LocationGeocodingError(
      'LOCATION_GEOCODING_PROVIDER_UNCONFIGURED',
      '地址地理编码服务未配置',
    );
  }
}

class MockLocationGeocodingProvider implements LocationGeocodingProviderPort {
  readonly kind = 'mock' as const;

  async geocode(input: LocationGeocodingRequest): Promise<LocationGeocodingResult> {
    const address = requireAddress(input.address);
    const city = input.city?.trim() || undefined;
    mockLocationGeocodingState.calls.push({ address, city });
    const outcome = mockLocationGeocodingState.outcomes.get(toMockKey(address, city));
    if (!outcome) {
      throw new LocationGeocodingError(
        'LOCATION_GEOCODING_INVALID_RESPONSE',
        '地址地理编码返回无效结果',
        { provider: 'mock', address },
      );
    }
    switch (outcome.type) {
      case 'success':
        return {
          longitude: outcome.longitude,
          latitude: outcome.latitude,
          coordinateSystem: DEFAULT_COORDINATE_SYSTEM,
        };
      case 'not_found':
        throw new LocationGeocodingError(
          'LOCATION_GEOCODING_ADDRESS_NOT_FOUND',
          '地址未找到可用坐标',
          { provider: 'mock', address },
        );
      case 'quota_exceeded':
        throw new LocationGeocodingError(
          'LOCATION_GEOCODING_QUOTA_EXCEEDED',
          '地址地理编码额度已耗尽',
          { provider: 'mock', address },
        );
      case 'timeout':
        throw new LocationGeocodingError(
          'LOCATION_GEOCODING_UPSTREAM_TIMEOUT',
          '地址地理编码请求超时',
          { provider: 'mock', address },
        );
      case 'upstream_unavailable':
        throw new LocationGeocodingError(
          'LOCATION_GEOCODING_UPSTREAM_UNAVAILABLE',
          outcome.message ?? '地址地理编码服务暂时不可用',
          { provider: 'mock', address },
        );
    }
  }
}

class BaiduLocationGeocodingProvider implements LocationGeocodingProviderPort {
  readonly kind = 'baidu' as const;

  constructor(private readonly config: AppConfigService) {}

  async geocode(input: LocationGeocodingRequest): Promise<LocationGeocodingResult> {
    const ak = this.config.baiduMapAk;
    if (!ak) {
      throw new LocationGeocodingError(
        'LOCATION_GEOCODING_PROVIDER_UNCONFIGURED',
        '地址地理编码服务未配置',
      );
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.locationGeocodingTimeoutMs);
    try {
      const url = new URL('https://api.map.baidu.com/geocoding/v3/');
      url.searchParams.set('address', requireAddress(input.address));
      url.searchParams.set('output', 'json');
      url.searchParams.set('ak', ak);
      url.searchParams.set('ret_coordtype', 'bd09ll');
      if (input.city?.trim()) {
        url.searchParams.set('city', input.city.trim());
      }
      const response = await fetch(this.sign(url), { signal: controller.signal });
      if (!response.ok) {
        throw new LocationGeocodingError(
          'LOCATION_GEOCODING_UPSTREAM_UNAVAILABLE',
          '地址地理编码服务暂时不可用',
          { provider: 'baidu', httpStatus: response.status },
        );
      }
      const payload = await response.json() as unknown;
      return parseBaiduGeocodingPayload(payload);
    } catch (error) {
      if (isAbortError(error)) {
        throw new LocationGeocodingError(
          'LOCATION_GEOCODING_UPSTREAM_TIMEOUT',
          '地址地理编码请求超时',
          { provider: 'baidu' },
        );
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  private sign(url: URL): URL {
    const sk = this.config.baiduMapSk;
    return sk ? appendBaiduSn(url, sk) : url;
  }
}

function parseBaiduGeocodingPayload(payload: unknown): LocationGeocodingResult {
  if (!payload || typeof payload !== 'object') {
    throw new LocationGeocodingError(
      'LOCATION_GEOCODING_INVALID_RESPONSE',
      '地址地理编码返回无效结果',
      { provider: 'baidu' },
    );
  }
  const status = (payload as { status?: unknown }).status;
  if (typeof status !== 'number') {
    throw new LocationGeocodingError(
      'LOCATION_GEOCODING_INVALID_RESPONSE',
      '地址地理编码返回无效结果',
      { provider: 'baidu' },
    );
  }
  if (status !== 0) {
    throw mapBaiduStatusError(status);
  }
  const result = (payload as { result?: unknown }).result;
  const location = result && typeof result === 'object' ? (result as { location?: unknown }).location : undefined;
  const lng = location && typeof location === 'object' ? (location as { lng?: unknown }).lng : undefined;
  const lat = location && typeof location === 'object' ? (location as { lat?: unknown }).lat : undefined;
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
    throw new LocationGeocodingError(
      'LOCATION_GEOCODING_INVALID_RESPONSE',
      '地址地理编码返回无效结果',
      { provider: 'baidu', status },
    );
  }
  return {
    longitude: Number(lng),
    latitude: Number(lat),
    coordinateSystem: DEFAULT_COORDINATE_SYSTEM,
  };
}

function mapBaiduStatusError(status: number): LocationGeocodingError {
  if (status === 302) {
    return new LocationGeocodingError(
      'LOCATION_GEOCODING_QUOTA_EXCEEDED',
      '地址地理编码额度已耗尽',
      { provider: 'baidu', status },
    );
  }
  return new LocationGeocodingError(
    'LOCATION_GEOCODING_UPSTREAM_REJECTED',
    '地址地理编码请求被上游拒绝',
    { provider: 'baidu', status },
  );
}

function requireAddress(value: string): string {
  const normalized = value.trim();
  if (!normalized) {
    throw new LocationGeocodingError(
      'LOCATION_GEOCODING_INVALID_RESPONSE',
      '地址地理编码返回无效结果',
    );
  }
  return normalized;
}

function toMockKey(address: string, city?: string): string {
  return `${city?.trim() || ''}::${requireAddress(address)}`;
}

function isAbortError(error: unknown): boolean {
  return !!error && typeof error === 'object' && 'name' in error && error.name === 'AbortError';
}
