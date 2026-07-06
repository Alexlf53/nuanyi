import { Provider } from '@nestjs/common';

import {
  createDiagnosticRegistry,
  DiagnosticRegistry,
  DiagnosticItem,
  DiagnosticProvider,
  DIAGNOSTIC_PROVIDERS,
  DIAGNOSTIC_REGISTRY,
} from './modules/foundation/diagnostics';
import {
  RESUME_LEAD_PERSISTENCE_DIAGNOSTIC,
  ResumeLeadPersistenceDiagnostic,
} from './modules/domain/applications/resume-lead.persistence';
import {
  SESSION_SOURCE_DIAGNOSTIC,
  SessionSourceDiagnostic,
} from './modules/foundation/auth/session-adapter';
import {
  createMaterialAccessDiagnostic,
  MaterialAccessDiagnostic,
} from './modules/foundation/files/material-access';

export const RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY = 'resumeLead.persistence';
export const SESSION_SOURCE_DIAGNOSTIC_KEY = 'auth.sessionSource';
export const MATERIAL_ACCESS_DIAGNOSTIC_KEY = 'materialAccess.provider';

export function createResumeLeadPersistenceDiagnosticProvider(
  diagnostic: ResumeLeadPersistenceDiagnostic,
): DiagnosticProvider {
  return {
    collect: (): DiagnosticItem => ({
      key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
      status: diagnostic.readProvider === 'prisma' && diagnostic.writeProvider === 'prisma' ? 'ok' : 'degraded',
      details: {
        mode: diagnostic.mode,
        databaseUrlConfigured: diagnostic.databaseUrlConfigured,
        readProvider: diagnostic.readProvider,
        writeProvider: diagnostic.writeProvider,
        ...(diagnostic.readFallbackReason ? { readFallbackReason: diagnostic.readFallbackReason } : {}),
        ...(diagnostic.writeFallbackReason ? { writeFallbackReason: diagnostic.writeFallbackReason } : {}),
      },
    }),
  };
}

export function createSessionSourceDiagnosticProvider(
  diagnostic: SessionSourceDiagnostic,
): DiagnosticProvider {
  return {
    collect: (): DiagnosticItem => ({
      key: SESSION_SOURCE_DIAGNOSTIC_KEY,
      status: diagnostic.realSessionEnabled ? 'ok' : diagnostic.mode === 'real' ? 'failed' : 'degraded',
      details: {
        mode: diagnostic.mode,
        adapter: diagnostic.adapter,
        source: diagnostic.source,
        fallbackEnabled: diagnostic.fallbackEnabled,
        realSessionEnabled: diagnostic.realSessionEnabled,
        ...(diagnostic.realSessionSourceConfigured === undefined
          ? {}
          : { realSessionSourceConfigured: diagnostic.realSessionSourceConfigured }),
        reason: diagnostic.reason,
      },
    }),
  };
}

export function createMaterialAccessDiagnosticProvider(
  diagnostic: MaterialAccessDiagnostic,
): DiagnosticProvider {
  return {
    collect: (): DiagnosticItem => ({
      key: MATERIAL_ACCESS_DIAGNOSTIC_KEY,
      status:
        diagnostic.safeUrlProviderConfigured && diagnostic.provider !== 'dev'
          ? 'ok'
          : 'degraded',
      details: {
        provider: diagnostic.provider,
        lookupConfigured: diagnostic.lookupConfigured,
        lookupProvider: diagnostic.lookupProvider,
        safeUrlProviderConfigured: diagnostic.safeUrlProviderConfigured,
        safeUrlProvider: diagnostic.safeUrlProvider,
        realSafeUrlProviderConfigured: diagnostic.realSafeUrlProviderConfigured,
        uploadTokenProvider: diagnostic.uploadTokenProvider,
        materialSessionProvider: diagnostic.materialSessionProvider,
        productionReady: diagnostic.productionReady,
        controlledRouteConfigured: diagnostic.controlledRouteConfigured,
        authorizationBoundary: diagnostic.authorizationBoundary,
        returnsPrivateStorageFields: diagnostic.returnsPrivateStorageFields,
        reason: diagnostic.reason,
      },
    }),
  };
}

export function createRootDiagnosticProviders(input: {
  resumeLeadPersistence: ResumeLeadPersistenceDiagnostic;
  sessionSource: SessionSourceDiagnostic;
  materialAccess?: MaterialAccessDiagnostic;
}): DiagnosticProvider[] {
  return [
    createResumeLeadPersistenceDiagnosticProvider(input.resumeLeadPersistence),
    createSessionSourceDiagnosticProvider(input.sessionSource),
    createMaterialAccessDiagnosticProvider(input.materialAccess ?? createMaterialAccessDiagnostic()),
  ];
}

export const ROOT_DIAGNOSTIC_PROVIDERS: Provider = {
  provide: DIAGNOSTIC_PROVIDERS,
  inject: [RESUME_LEAD_PERSISTENCE_DIAGNOSTIC, SESSION_SOURCE_DIAGNOSTIC],
  useFactory: (
    resumeLeadPersistence: ResumeLeadPersistenceDiagnostic,
    sessionSource: SessionSourceDiagnostic,
  ) =>
    createRootDiagnosticProviders({
      resumeLeadPersistence,
      sessionSource,
      materialAccess: createMaterialAccessDiagnostic({
        provider: 'dev',
        lookupConfigured: true,
      }),
    }),
};

export const ROOT_DIAGNOSTIC_REGISTRY: Provider = {
  provide: DIAGNOSTIC_REGISTRY,
  inject: [DIAGNOSTIC_PROVIDERS],
  useFactory: (providers: DiagnosticProvider[]): DiagnosticRegistry => createDiagnosticRegistry(providers),
};
