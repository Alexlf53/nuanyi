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
    realSafeUrlProviderConfigured: boolean;
    uploadTokenProvider: 'dev' | 'unconfigured';
    materialSessionProvider: 'dev' | 'unconfigured';
    productionReady: false;
    controlledRouteConfigured: boolean;
    reason: string;
  };
}

export interface RealSafeMaterialUrlProviderPort extends SafeMaterialUrlProviderPort {
  createSafeUrl(input: SafeMaterialUrlInput & { storageRef: string }): string;
}

export interface MaterialUploadTokenProviderPort {
  createUploadToken(input: { userId: string; fileName: string; mimeType?: string; fileSize?: number }): {
    uploadToken: string;
    uploadUrl: string;
    expiresAt: string;
  };
}

export interface MaterialSessionProviderPort {
  resolveMaterialReference(input: { uploadToken: string }): { materialId: string };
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
      realSafeUrlProviderConfigured: false,
      uploadTokenProvider: 'unconfigured' as const,
      materialSessionProvider: 'unconfigured' as const,
      productionReady: false as const,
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
      realSafeUrlProviderConfigured: false,
      uploadTokenProvider: 'dev' as const,
      materialSessionProvider: 'dev' as const,
      productionReady: false as const,
      controlledRouteConfigured: true,
      reason: 'dev safe URL provider serves prevalidated public material URLs through a controlled route; real OSS safe URL, upload token, and material session providers are not configured',
    };
  }
}

export function createSafeMaterialUrlProvider(): SafeMaterialUrlProviderPort {
  return new DevSafeMaterialUrlProvider();
}
