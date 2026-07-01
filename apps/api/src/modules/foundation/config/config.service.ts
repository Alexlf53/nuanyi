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

  private readBoolean(key: string, defaultValue: boolean): boolean {
    const value = process.env[key];

    if (value === undefined) {
      return defaultValue;
    }

    return value === '1' || value.toLowerCase() === 'true';
  }
}
