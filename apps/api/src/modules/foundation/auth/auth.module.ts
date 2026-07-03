import { Module } from '@nestjs/common';
import { AdminSessionService } from './admin-session.service';
import { EnterpriseSessionService } from './enterprise-session.service';
import { MiniappSessionService } from './miniapp-session.service';
import {
  SESSION_ADAPTER,
  SESSION_SOURCE_DIAGNOSTIC,
  createSessionAdapterForMode,
  createSessionSourceDiagnostic,
  resolveSessionSourceMode,
} from './session-adapter';

@Module({
  providers: [
    {
      provide: SESSION_ADAPTER,
      useFactory: () => {
        const mode = resolveSessionSourceMode();

        return createSessionAdapterForMode(mode);
      },
    },
    {
      provide: SESSION_SOURCE_DIAGNOSTIC,
      useFactory: () => createSessionSourceDiagnostic(),
    },
    AdminSessionService,
    EnterpriseSessionService,
    MiniappSessionService,
  ],
  exports: [
    SESSION_SOURCE_DIAGNOSTIC,
    AdminSessionService,
    EnterpriseSessionService,
    MiniappSessionService,
  ],
})
export class AuthModule {}
