import { Injectable } from '@nestjs/common';

@Injectable()
export class AppConfigService {
  get port(): number {
    return Number(process.env.PORT ?? 3001);
  }

  get databaseUrl(): string {
    return process.env.DATABASE_URL ?? '';
  }

  get enableCompanyOnboardingThirdPartyVerification(): boolean {
    return this.readBoolean('ENABLE_COMPANY_ONBOARDING_THIRD_PARTY_VERIFICATION', false);
  }

  get enableCompanyOnboardingPlatformAudit(): boolean {
    return this.readBoolean('ENABLE_COMPANY_ONBOARDING_PLATFORM_AUDIT', true);
  }

  get baiduMapAk(): string | null {
    const value = process.env.BAIDU_MAP_AK?.trim();
    return value ? value : null;
  }

  get baiduMapSk(): string | null {
    const value = process.env.BAIDU_MAP_SK?.trim();
    return value ? value : null;
  }

  get locationGeocodingProvider(): 'baidu' | 'mock' | 'disabled' {
    const value = process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER?.trim().toLowerCase();
    if (value === 'mock') {
      if (process.env.NODE_ENV !== 'test') {
        throw new Error('NUNYI_API_LOCATION_GEOCODING_PROVIDER=mock 仅允许在测试环境使用');
      }
      return 'mock';
    }
    if (value === 'disabled') {
      return 'disabled';
    }
    return this.baiduMapAk ? 'baidu' : 'disabled';
  }

  get locationGeocodingTimeoutMs(): number {
    const value = Number(process.env.NUNYI_API_LOCATION_GEOCODING_TIMEOUT_MS ?? 3000);
    return Number.isInteger(value) && value > 0 ? value : 3000;
  }

  get locationStaticMapProvider(): 'baidu' | 'mock' | 'disabled' {
    const value = process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER?.trim().toLowerCase();
    if (value === 'mock') {
      if (process.env.NODE_ENV !== 'test') {
        throw new Error('NUNYI_API_LOCATION_STATIC_MAP_PROVIDER=mock 仅允许在测试环境使用');
      }
      return 'mock';
    }
    if (value === 'disabled') {
      return 'disabled';
    }
    return this.baiduMapAk ? 'baidu' : 'disabled';
  }

  get locationStaticMapTimeoutMs(): number {
    const value = Number(process.env.NUNYI_API_LOCATION_STATIC_MAP_TIMEOUT_MS ?? 3000);
    return Number.isInteger(value) && value > 0 ? value : 3000;
  }

  get locationStaticMapCacheMaxEntries(): number {
    const value = Number(process.env.NUNYI_API_LOCATION_STATIC_MAP_CACHE_MAX_ENTRIES ?? 200);
    return Number.isInteger(value) && value > 0 ? value : 200;
  }

  private readBoolean(key: string, defaultValue: boolean): boolean {
    const value = process.env[key];

    if (value === undefined) {
      return defaultValue;
    }

    return value === '1' || value.toLowerCase() === 'true';
  }
}
