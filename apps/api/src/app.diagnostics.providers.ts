import {
  ResumeLeadPersistenceDiagnostic,
} from './modules/domain/applications/resume-lead.persistence';
import {
  JobPostingPersistenceDiagnostic,
} from './modules/domain/jobs/job-posting.persistence';
import {
  DiagnosticItem,
  DiagnosticProvider,
} from './modules/foundation/diagnostics';
import {
  SessionSourceDiagnostic,
} from './modules/foundation/auth/session-adapter';
import {
  MaterialAccessDiagnostic,
} from './modules/foundation/files/material-access';

export const RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY = 'resumeLead.persistence';
export const JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY = 'jobPosting.persistence';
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

export function createJobPostingPersistenceDiagnosticProvider(
  diagnostic: JobPostingPersistenceDiagnostic,
): DiagnosticProvider {
  return {
    collect: (): DiagnosticItem => ({
      key: JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
      status: diagnostic.runtimeProvider === 'prisma'
        ? 'ok'
        : diagnostic.runtimeProvider === 'unavailable'
          ? 'failed'
          : 'degraded',
      details: {
        mode: diagnostic.mode,
        databaseUrlConfigured: diagnostic.databaseUrlConfigured,
        runtimeProvider: diagnostic.runtimeProvider,
        prismaSeamProvider: diagnostic.prismaSeamProvider,
        availability: diagnostic.availability,
        productionReady: diagnostic.productionReady,
        ...(diagnostic.reason ? { reason: diagnostic.reason } : {}),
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
      status: diagnostic.realSessionEnabled ? 'ok' : diagnostic.adapter === 'real' ? 'failed' : 'degraded',
      details: {
        mode: diagnostic.mode,
        adapter: diagnostic.adapter,
        source: diagnostic.source,
        fallbackEnabled: diagnostic.fallbackEnabled,
        realSessionEnabled: diagnostic.realSessionEnabled,
        ...(diagnostic.realSessionSourceConfigured === undefined
          ? {}
          : { realSessionSourceConfigured: diagnostic.realSessionSourceConfigured }),
        productionReady: diagnostic.productionReady,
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
