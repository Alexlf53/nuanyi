export type MaterialAccessProvider = 'dev' | 'unconfigured';
export type MaterialAccessActorType = 'platform_admin' | 'miniapp_user' | 'enterprise_account';

export interface MaterialAccessRouteRequest {
  materialId: string;
  actorId: string;
  actorType: MaterialAccessActorType;
  source: 'admin' | 'miniapp' | 'enterprise';
  companyId?: string;
}

export type MaterialAccessResolvedRoute =
  | { mode: 'redirect'; url: string }
  | { mode: 'content'; bytes: Buffer; mimeType: string };

export interface DevMaterialUploadBody {
  mimeType?: string;
  fileSize?: number;
}

export interface DevMaterialUploadRequest extends DevMaterialUploadBody {
  userId: string;
  fileName: string;
  allowedMimeTypes?: string[];
  maxFileSizeBytes?: number;
}

export interface DevMaterialUploadResult {
  mode: 'dev';
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  note: string;
}

export interface DevMaterialUploadPreparation extends DevMaterialUploadResult {
  fileId: string;
  uploadToken: string;
  uploadMethod: 'POST';
  uploadUrl: string;
  expiresAt: string;
  headers: Record<string, string>;
  maxFileSizeBytes: number;
  allowedMimeTypes: string[];
}

export interface MaterialAccessRouteProviderDiagnostic {
  provider: MaterialAccessProvider;
  controlledRouteConfigured: boolean;
  productionReady: false;
  authorizationBoundary: 'session-seam-only';
  reason: string;
}

export const MATERIAL_ACCESS_ROUTE_PROVIDER_DIAGNOSTIC: MaterialAccessRouteProviderDiagnostic = {
  provider: 'dev',
  controlledRouteConfigured: true,
  productionReady: false,
  authorizationBoundary: 'session-seam-only',
  reason: 'controlled material access route uses a dev safe URL provider until real OSS wiring is ready',
};

export interface MaterialAccessDiagnostic {
  provider: MaterialAccessProvider;
  lookupConfigured: boolean;
  lookupProvider: 'configured' | 'unconfigured';
  safeUrlProviderConfigured: boolean;
  safeUrlProvider: MaterialAccessProvider;
  realSafeUrlProviderConfigured: boolean;
  uploadTokenProvider: MaterialAccessProvider;
  materialSessionProvider: MaterialAccessProvider;
  productionReady: false;
  controlledRouteConfigured: boolean;
  authorizationBoundary: 'session-seam-only';
  returnsPrivateStorageFields: false;
  reason: string;
}

export function createMaterialAccessDiagnostic(input: {
  provider?: MaterialAccessProvider;
  lookupConfigured?: boolean;
} = {}): MaterialAccessDiagnostic {
  const provider = input.provider ?? 'unconfigured';
  const lookupConfigured = input.lookupConfigured ?? false;

  if (provider === 'dev') {
    return {
      provider,
      lookupConfigured,
      lookupProvider: lookupConfigured ? 'configured' : 'unconfigured',
      safeUrlProviderConfigured: true,
      safeUrlProvider: 'dev',
      realSafeUrlProviderConfigured: false,
      uploadTokenProvider: 'dev',
      materialSessionProvider: 'dev',
      productionReady: false,
      controlledRouteConfigured: true,
      authorizationBoundary: 'session-seam-only',
      returnsPrivateStorageFields: false,
      reason: 'dev material access serves prevalidated public display URLs through a controlled route; real OSS safe URL, upload token, and material session providers are not configured',
    };
  }

  return {
    provider,
    lookupConfigured,
    lookupProvider: lookupConfigured ? 'configured' : 'unconfigured',
    safeUrlProviderConfigured: false,
    safeUrlProvider: 'unconfigured',
    realSafeUrlProviderConfigured: false,
    uploadTokenProvider: 'unconfigured',
    materialSessionProvider: 'unconfigured',
    productionReady: false,
    controlledRouteConfigured: false,
    authorizationBoundary: 'session-seam-only',
    returnsPrivateStorageFields: false,
    reason: 'real OSS safe URL provider is not configured yet',
  };
}

export function isSafePublicMaterialUrl(fileUrl: string): boolean {
  if (!fileUrl.startsWith('/') && !/^https?:\/\//i.test(fileUrl)) {
    return false;
  }
  if (fileUrl.startsWith('//')) {
    return false;
  }

  try {
    const url = new URL(fileUrl, 'https://nuanyi.local');

    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return false;
    }

    return !Array.from(url.searchParams.keys()).some((key) =>
      /signature|token|secret|object-?key|signed_?url|bucket|internal_?path/i.test(key),
    );
  } catch {
    return false;
  }
}
