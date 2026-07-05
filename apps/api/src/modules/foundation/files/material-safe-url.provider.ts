import { createAuthHttpException } from '../auth/auth-error-response';
import { isSafePublicMaterialUrl } from './material-access';

export const SAFE_MATERIAL_URL_PROVIDER = Symbol('SAFE_MATERIAL_URL_PROVIDER');

export interface SafeMaterialUrlInput {
  materialId: string;
  publicUrl?: string | null;
  storageProvider?: string | null;
  storageRef?: string | null;
  fileName?: string | null;
}

export interface SafeMaterialUrlProviderPort {
  createSafeUrl(input: SafeMaterialUrlInput): string;
  getDiagnostic(): {
    provider: 'dev' | 'unconfigured';
    safeUrlProviderConfigured: boolean;
    controlledRouteConfigured: boolean;
    reason: string;
  };
}

export class UnconfiguredSafeMaterialUrlProvider implements SafeMaterialUrlProviderPort {
  createSafeUrl(input: SafeMaterialUrlInput): never {
    void input;

    throw createAuthHttpException(
      403,
      'MATERIAL_SAFE_URL_PROVIDER_UNCONFIGURED',
      '材料安全 URL 服务尚未配置',
    );
  }

  getDiagnostic() {
    return {
      provider: 'unconfigured' as const,
      safeUrlProviderConfigured: false,
      controlledRouteConfigured: false,
      reason: 'real OSS safe URL provider is not configured yet',
    };
  }
}

export class DevSafeMaterialUrlProvider implements SafeMaterialUrlProviderPort {
  createSafeUrl(input: SafeMaterialUrlInput): string {
    if (!input.publicUrl || !isSafePublicMaterialUrl(input.publicUrl)) {
      throw createAuthHttpException(
        403,
        'MATERIAL_SAFE_URL_PROVIDER_UNCONFIGURED',
        '材料安全 URL 服务尚未配置',
      );
    }

    return input.publicUrl;
  }

  getDiagnostic() {
    return {
      provider: 'dev' as const,
      safeUrlProviderConfigured: true,
      controlledRouteConfigured: true,
      reason: 'dev safe URL provider serves prevalidated public material URLs through a controlled route',
    };
  }
}

export function createSafeMaterialUrlProvider(): SafeMaterialUrlProviderPort {
  return new DevSafeMaterialUrlProvider();
}
