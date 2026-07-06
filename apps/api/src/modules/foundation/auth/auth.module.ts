import { Module } from '@nestjs/common';
import { AdminSessionService } from './admin-session.service';
import { AuthorizationPolicyService } from './authorization-policy';
import { EnterpriseSessionService } from './enterprise-session.service';
import { MiniappSessionService } from './miniapp-session.service';
import {
  PRODUCTION_POLICY_SOURCE,
  PRODUCTION_POLICY_SOURCE_DIAGNOSTIC,
  createProductionPolicySource,
} from './production-policy-source';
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
    {
      provide: PRODUCTION_POLICY_SOURCE,
      useFactory: () => createProductionPolicySource(),
    },
    {
      provide: PRODUCTION_POLICY_SOURCE_DIAGNOSTIC,
      useFactory: () => createProductionPolicySource().getDiagnostic(),
    },
    AdminSessionService,
    AuthorizationPolicyService,
    EnterpriseSessionService,
    MiniappSessionService,
  ],
  exports: [
    SESSION_SOURCE_DIAGNOSTIC,
    PRODUCTION_POLICY_SOURCE,
    PRODUCTION_POLICY_SOURCE_DIAGNOSTIC,
    AdminSessionService,
    AuthorizationPolicyService,
    EnterpriseSessionService,
    MiniappSessionService,
  ],
})
export class AuthModule {}
