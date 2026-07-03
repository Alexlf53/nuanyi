import { createAuthHttpException } from '../auth/auth-error-response';

export const SAFE_MATERIAL_URL_PROVIDER = Symbol('SAFE_MATERIAL_URL_PROVIDER');

export interface SafeMaterialUrlInput {
  materialId: string;
  storageProvider?: string | null;
  storageRef?: string | null;
  fileName?: string | null;
}

export interface SafeMaterialUrlProviderPort {
  createSafeUrl(input: SafeMaterialUrlInput): string;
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
}

export function createSafeMaterialUrlProvider(): SafeMaterialUrlProviderPort {
  return new UnconfiguredSafeMaterialUrlProvider();
}
