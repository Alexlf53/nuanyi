export type MaterialAccessProvider = 'dev' | 'unconfigured';
export type MaterialAccessActorType = 'platform_admin' | 'miniapp_user';

export interface MaterialAccessRouteRequest {
  materialId: string;
  actorId: string;
  actorType: MaterialAccessActorType;
  source: 'admin' | 'miniapp';
}

export interface MaterialAccessRouteProviderDiagnostic {
  provider: 'unconfigured';
  controlledRouteConfigured: false;
  authorizationBoundary: 'session-seam-only';
  reason: string;
}

export const MATERIAL_ACCESS_ROUTE_PROVIDER_DIAGNOSTIC: MaterialAccessRouteProviderDiagnostic = {
  provider: 'unconfigured',
  controlledRouteConfigured: false,
  authorizationBoundary: 'session-seam-only',
  reason: 'controlled material access route is reserved for a future OSS safe URL provider',
};

export interface MaterialAccessDiagnostic {
  provider: MaterialAccessProvider;
  lookupConfigured: boolean;
  lookupProvider: 'configured' | 'unconfigured';
  safeUrlProviderConfigured: boolean;
  safeUrlProvider: 'unconfigured';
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
      safeUrlProviderConfigured: false,
      safeUrlProvider: 'unconfigured',
      controlledRouteConfigured: false,
      authorizationBoundary: 'session-seam-only',
      returnsPrivateStorageFields: false,
      reason: 'dev material access returns prevalidated public display URLs only',
    };
  }

  return {
    provider,
    lookupConfigured,
    lookupProvider: lookupConfigured ? 'configured' : 'unconfigured',
    safeUrlProviderConfigured: false,
    safeUrlProvider: 'unconfigured',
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
