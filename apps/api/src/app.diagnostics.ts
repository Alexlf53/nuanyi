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

export const RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY = 'resumeLead.persistence';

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

export function createRootDiagnosticProviders(input: {
  resumeLeadPersistence: ResumeLeadPersistenceDiagnostic;
}): DiagnosticProvider[] {
  return [
    createResumeLeadPersistenceDiagnosticProvider(input.resumeLeadPersistence),
  ];
}

export const ROOT_DIAGNOSTIC_PROVIDERS: Provider = {
  provide: DIAGNOSTIC_PROVIDERS,
  inject: [RESUME_LEAD_PERSISTENCE_DIAGNOSTIC],
  useFactory: (resumeLeadPersistence: ResumeLeadPersistenceDiagnostic) =>
    createRootDiagnosticProviders({ resumeLeadPersistence }),
};

export const ROOT_DIAGNOSTIC_REGISTRY: Provider = {
  provide: DIAGNOSTIC_REGISTRY,
  inject: [DIAGNOSTIC_PROVIDERS],
  useFactory: (providers: DiagnosticProvider[]): DiagnosticRegistry => createDiagnosticRegistry(providers),
};
