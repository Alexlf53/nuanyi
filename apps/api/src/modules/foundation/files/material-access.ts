export type MaterialAccessProvider = 'dev' | 'unconfigured';

export interface MaterialAccessDiagnostic {
  provider: MaterialAccessProvider;
  safeUrlProviderConfigured: boolean;
  returnsPrivateStorageFields: false;
  reason: string;
}

export function createMaterialAccessDiagnostic(input: {
  provider?: MaterialAccessProvider;
} = {}): MaterialAccessDiagnostic {
  const provider = input.provider ?? 'unconfigured';

  if (provider === 'dev') {
    return {
      provider,
      safeUrlProviderConfigured: false,
      returnsPrivateStorageFields: false,
      reason: 'dev material access returns prevalidated public display URLs only',
    };
  }

  return {
    provider,
    safeUrlProviderConfigured: false,
    returnsPrivateStorageFields: false,
    reason: 'real OSS safe URL provider is not configured yet',
  };
}

export function isSafePublicMaterialUrl(fileUrl: string): boolean {
  try {
    const url = new URL(fileUrl);

    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return false;
    }

    return !Array.from(url.searchParams.keys()).some((key) =>
      /signature|token|secret|object-?key/i.test(key),
    );
  } catch {
    return fileUrl.startsWith('/');
  }
}
