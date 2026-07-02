export type DiagnosticStatus = 'ok' | 'degraded' | 'failed';

export interface DiagnosticItem {
  key: string;
  status: DiagnosticStatus;
  details?: Record<string, unknown>;
}

export interface DiagnosticProvider {
  collect(): DiagnosticItem | Promise<DiagnosticItem>;
}

export interface DiagnosticRegistry {
  collect(): Promise<DiagnosticItem[]>;
}

export const DIAGNOSTIC_REGISTRY = Symbol('DIAGNOSTIC_REGISTRY');
export const DIAGNOSTIC_PROVIDERS = Symbol('DIAGNOSTIC_PROVIDERS');

export function createDiagnosticRegistry(providers: readonly DiagnosticProvider[] = []): DiagnosticRegistry {
  return {
    collect: async () => Promise.all(providers.map((provider) => provider.collect())),
  };
}
