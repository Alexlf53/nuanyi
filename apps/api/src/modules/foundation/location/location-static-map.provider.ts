import {
  BadRequestException,
  GatewayTimeoutException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DEFAULT_COORDINATE_SYSTEM, type CoordinateSystem } from '@nuanyi/shared-kernel';
import { AppConfigService } from '../config/config.service';
import { appendBaiduSn } from './baidu-sn-signature';

type StaticMapProviderKind = 'baidu' | 'mock' | 'disabled';
type StaticMapErrorCode =
  | 'LOCATION_STATIC_MAP_PROVIDER_UNCONFIGURED'
  | 'LOCATION_STATIC_MAP_UPSTREAM_UNAVAILABLE'
  | 'LOCATION_STATIC_MAP_UPSTREAM_TIMEOUT'
  | 'LOCATION_STATIC_MAP_UPSTREAM_REJECTED'
  | 'LOCATION_STATIC_MAP_INVALID_RESPONSE';

export interface LocationStaticMapRenderInput {
  longitude: number;
  latitude: number;
  coordinateSystem: CoordinateSystem;
  width: number;
  height: number;
  zoom: number;
}

interface ControlledLocationStaticMapRenderInput extends LocationStaticMapRenderInput {
  cacheNamespace: string;
  cacheOwnerId: string;
}

interface LocationStaticMapRenderResult {
  bytes: Buffer;
  mimeType: 'image/png';
}

interface LocationStaticMapProviderPort {
  readonly kind: StaticMapProviderKind;
  render(input: LocationStaticMapRenderInput): Promise<LocationStaticMapRenderResult>;
}

type MockLocationStaticMapOutcome =
  | { type: 'success'; body: Buffer; mimeType?: 'image/png' }
  | { type: 'timeout' }
  | { type: 'upstream_unavailable'; message?: string }
  | { type: 'upstream_rejected'; message?: string }
  | { type: 'invalid_response' };

type MockLocationStaticMapSeed = {
  longitude: number;
  latitude: number;
  width: number;
  height: number;
  outcome: MockLocationStaticMapOutcome;
};

type MockLocationStaticMapCall = {
  longitude: number;
  latitude: number;
  width: number;
  height: number;
  zoom: number;
};

const mockLocationStaticMapState = {
  outcomes: new Map<string, MockLocationStaticMapOutcome>(),
  calls: [] as MockLocationStaticMapCall[],
};

const DEFAULT_STATIC_MAP_ZOOM = 16;

export const LOCATION_STATIC_MAP_PROVIDER = Symbol('LOCATION_STATIC_MAP_PROVIDER');

export class LocationStaticMapError extends Error {
  constructor(
    readonly code: StaticMapErrorCode,
    message: string,
    readonly details?: Record<string, string | number | boolean | null | undefined>,
  ) {
    super(message);
  }
}

@Injectable()
export class LocationStaticMapCacheService {
  private readonly entries = new Map<string, LocationStaticMapRenderResult>();
  private readonly inflight = new Map<string, Promise<LocationStaticMapRenderResult>>();

  constructor(@Inject(AppConfigService) private readonly config: AppConfigService) {}

  async getOrCreate(
    key: string,
    loader: () => Promise<LocationStaticMapRenderResult>,
  ): Promise<LocationStaticMapRenderResult> {
    const cached = this.entries.get(key);
    if (cached) {
      this.entries.delete(key);
      this.entries.set(key, cached);
      return cached;
    }
    const inflight = this.inflight.get(key);
    if (inflight) {
      return inflight;
    }
    const loading = loader()
      .then((result) => {
        this.entries.set(key, result);
        while (this.entries.size > this.config.locationStaticMapCacheMaxEntries) {
          const oldestKey = this.entries.keys().next().value;
          if (!oldestKey) {
            break;
          }
          this.entries.delete(oldestKey);
        }
        return result;
      })
      .finally(() => {
        this.inflight.delete(key);
      });
    this.inflight.set(key, loading);
    return loading;
  }
}

@Injectable()
export class LocationStaticMapService {
  constructor(
    @Inject(LOCATION_STATIC_MAP_PROVIDER)
    private readonly provider: LocationStaticMapProviderPort,
    @Inject(LocationStaticMapCacheService)
    private readonly cache: LocationStaticMapCacheService,
  ) {}

  async renderControlled(input: ControlledLocationStaticMapRenderInput): Promise<LocationStaticMapRenderResult> {
    const normalized = normalizeStaticMapInput(input);
    const key = toCacheKey(input.cacheNamespace, input.cacheOwnerId, normalized);
    return this.cache.getOrCreate(key, () => this.provider.render(normalized));
  }
}

export function createLocationStaticMapHttpException(error: unknown): never {
  if (error instanceof LocationStaticMapError) {
    const body = {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    };
    switch (error.code) {
      case 'LOCATION_STATIC_MAP_UPSTREAM_TIMEOUT':
        throw new GatewayTimeoutException(body);
      default:
        throw new ServiceUnavailableException(body);
    }
  }
  throw error;
}

export function createLocationStaticMapProvider(config: AppConfigService): LocationStaticMapProviderPort {
  switch (config.locationStaticMapProvider) {
    case 'mock':
      return new MockLocationStaticMapProvider();
    case 'baidu':
      return new BaiduLocationStaticMapProvider(config);
    default:
      return new DisabledLocationStaticMapProvider();
  }
}

export function seedMockLocationStaticMapProviderState(entries: readonly MockLocationStaticMapSeed[]) {
  mockLocationStaticMapState.outcomes.clear();
  mockLocationStaticMapState.calls = [];
  for (const entry of entries) {
    mockLocationStaticMapState.outcomes.set(toMockKey(entry), entry.outcome);
  }
}

export function resetMockLocationStaticMapProviderState() {
  mockLocationStaticMapState.outcomes.clear();
  mockLocationStaticMapState.calls = [];
}

export function getMockLocationStaticMapCalls(): MockLocationStaticMapCall[] {
  return [...mockLocationStaticMapState.calls];
}

class DisabledLocationStaticMapProvider implements LocationStaticMapProviderPort {
  readonly kind = 'disabled' as const;

  async render(): Promise<LocationStaticMapRenderResult> {
    throw new LocationStaticMapError(
      'LOCATION_STATIC_MAP_PROVIDER_UNCONFIGURED',
      '静态图服务未配置',
    );
  }
}

class MockLocationStaticMapProvider implements LocationStaticMapProviderPort {
  readonly kind = 'mock' as const;

  async render(input: LocationStaticMapRenderInput): Promise<LocationStaticMapRenderResult> {
    const normalized = normalizeStaticMapInput(input);
    mockLocationStaticMapState.calls.push({
      longitude: normalized.longitude,
      latitude: normalized.latitude,
      width: normalized.width,
      height: normalized.height,
      zoom: normalized.zoom,
    });
    const outcome = mockLocationStaticMapState.outcomes.get(toMockKey(normalized));
    if (!outcome) {
      throw new LocationStaticMapError(
        'LOCATION_STATIC_MAP_INVALID_RESPONSE',
        '静态图服务返回无效结果',
        { provider: 'mock' },
      );
    }
    switch (outcome.type) {
      case 'success':
        return {
          bytes: outcome.body,
          mimeType: outcome.mimeType ?? 'image/png',
        };
      case 'timeout':
        throw new LocationStaticMapError(
          'LOCATION_STATIC_MAP_UPSTREAM_TIMEOUT',
          '静态图请求超时',
          { provider: 'mock' },
        );
      case 'upstream_unavailable':
        throw new LocationStaticMapError(
          'LOCATION_STATIC_MAP_UPSTREAM_UNAVAILABLE',
          outcome.message ?? '静态图服务暂时不可用',
          { provider: 'mock' },
        );
      case 'upstream_rejected':
        throw new LocationStaticMapError(
          'LOCATION_STATIC_MAP_UPSTREAM_REJECTED',
          outcome.message ?? '静态图请求被上游拒绝',
          { provider: 'mock' },
        );
      case 'invalid_response':
        throw new LocationStaticMapError(
          'LOCATION_STATIC_MAP_INVALID_RESPONSE',
          '静态图服务返回无效结果',
          { provider: 'mock' },
        );
    }
  }
}

export class BaiduLocationStaticMapProvider implements LocationStaticMapProviderPort {
  readonly kind = 'baidu' as const;

  constructor(private readonly config: AppConfigService) {}

  async render(input: LocationStaticMapRenderInput): Promise<LocationStaticMapRenderResult> {
    const ak = this.config.baiduMapAk;
    if (!ak) {
      throw new LocationStaticMapError(
        'LOCATION_STATIC_MAP_PROVIDER_UNCONFIGURED',
        '静态图服务未配置',
      );
    }
    const normalized = normalizeStaticMapInput(input);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.locationStaticMapTimeoutMs);
    try {
      const url = new URL('https://api.map.baidu.com/staticimage/v2');
      url.searchParams.set('ak', ak);
      url.searchParams.set('center', `${normalized.longitude},${normalized.latitude}`);
      url.searchParams.set('width', String(normalized.width));
      url.searchParams.set('height', String(normalized.height));
      url.searchParams.set('zoom', String(normalized.zoom));
      url.searchParams.set('coordtype', 'bd09ll');
      url.searchParams.set('markers', `${normalized.longitude},${normalized.latitude}`);
      const response = await fetch(this.sign(url), { signal: controller.signal });
      if (!response.ok) {
        throw new LocationStaticMapError(
          'LOCATION_STATIC_MAP_UPSTREAM_UNAVAILABLE',
          '静态图服务暂时不可用',
          { provider: 'baidu', httpStatus: response.status },
        );
      }
      const mimeType = normalizeImageMimeType(response.headers.get('content-type'));
      if (!mimeType) {
        throw new LocationStaticMapError(
          'LOCATION_STATIC_MAP_INVALID_RESPONSE',
          '静态图服务返回无效结果',
          { provider: 'baidu', contentType: response.headers.get('content-type') ?? null },
        );
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length === 0) {
        throw new LocationStaticMapError(
          'LOCATION_STATIC_MAP_INVALID_RESPONSE',
          '静态图服务返回无效结果',
          { provider: 'baidu', contentType: mimeType },
        );
      }
      return { bytes, mimeType };
    } catch (error) {
      if (isAbortError(error)) {
        throw new LocationStaticMapError(
          'LOCATION_STATIC_MAP_UPSTREAM_TIMEOUT',
          '静态图请求超时',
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

export function parseStaticMapDimensions(input: {
  width?: string | number | null;
  height?: string | number | null;
  defaultWidth: number;
  defaultHeight: number;
}): { width: number; height: number } {
  return {
    width: normalizeDimension('width', input.width ?? input.defaultWidth),
    height: normalizeDimension('height', input.height ?? input.defaultHeight),
  };
}

function normalizeStaticMapInput(input: LocationStaticMapRenderInput): LocationStaticMapRenderInput {
  return {
    longitude: normalizeCoordinate(input.longitude, 'longitude'),
    latitude: normalizeCoordinate(input.latitude, 'latitude'),
    coordinateSystem: normalizeCoordinateSystem(input.coordinateSystem),
    width: normalizeDimension('width', input.width),
    height: normalizeDimension('height', input.height),
    zoom: normalizeZoom(input.zoom),
  };
}

function normalizeCoordinate(value: number, field: 'longitude' | 'latitude'): number {
  if (!Number.isFinite(value)) {
    throw new LocationStaticMapError(
      'LOCATION_STATIC_MAP_INVALID_RESPONSE',
      '静态图服务返回无效结果',
      { field },
    );
  }
  return value;
}

function normalizeCoordinateSystem(value: CoordinateSystem): CoordinateSystem {
  if (value !== DEFAULT_COORDINATE_SYSTEM) {
    throw new LocationStaticMapError(
      'LOCATION_STATIC_MAP_INVALID_RESPONSE',
      '静态图服务返回无效结果',
      { coordinateSystem: value },
    );
  }
  return value;
}

function normalizeDimension(field: 'width' | 'height', value: string | number): number {
  const normalized = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(normalized) || normalized <= 0 || normalized > 1024) {
    throw new BadRequestException({
      success: false,
      error: {
        code: 'PUBLIC_COMPANY_STATIC_MAP_INVALID_SIZE',
        message: '静态图尺寸无效',
        details: { field },
      },
    });
  }
  return normalized;
}

function normalizeZoom(value: number): number {
  if (!Number.isInteger(value) || value < 3 || value > 19) {
    return DEFAULT_STATIC_MAP_ZOOM;
  }
  return value;
}

function toCacheKey(
  namespace: string,
  ownerId: string,
  input: LocationStaticMapRenderInput,
): string {
  return [
    namespace.trim(),
    ownerId.trim(),
    input.coordinateSystem,
    input.longitude,
    input.latitude,
    input.width,
    input.height,
    input.zoom,
  ].join(':');
}

function toMockKey(input: {
  longitude: number;
  latitude: number;
  width: number;
  height: number;
}): string {
  return `${input.longitude}:${input.latitude}:${input.width}:${input.height}`;
}

function normalizeImageMimeType(value: string | null): 'image/png' | null {
  const normalized = value?.split(';', 1)[0]?.trim().toLowerCase();
  if (normalized === 'image/png') {
    return 'image/png';
  }
  return null;
}

function isAbortError(error: unknown): boolean {
  return !!error && typeof error === 'object' && 'name' in error && error.name === 'AbortError';
}
