import { Module } from '@nestjs/common';

import {
  createDiagnosticRegistry,
  DIAGNOSTIC_PROVIDERS,
  DIAGNOSTIC_REGISTRY,
  DiagnosticProvider,
} from './diagnostics.registry';

@Module({
  providers: [
    {
      provide: DIAGNOSTIC_PROVIDERS,
      useValue: [] satisfies DiagnosticProvider[],
    },
    {
      provide: DIAGNOSTIC_REGISTRY,
      inject: [DIAGNOSTIC_PROVIDERS],
      useFactory: (providers: DiagnosticProvider[]) => createDiagnosticRegistry(providers),
    },
  ],
  exports: [DIAGNOSTIC_PROVIDERS, DIAGNOSTIC_REGISTRY],
})
export class DiagnosticsModule {}
