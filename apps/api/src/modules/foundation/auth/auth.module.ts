import { Module } from '@nestjs/common';
import { AdminSessionService } from './admin-session.service';
import { AuthorizationPolicyService } from './authorization-policy';
import { EnterpriseSessionService } from './enterprise-session.service';
import { MiniappSessionService } from './miniapp-session.service';
import { RoutePermissionGuard } from './route-permission.guard';
import {
  DATA_SCOPE_RUNTIME_EVIDENCE,
  DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC,
  LocalDataScopeRuntimeEvidence,
} from './data-scope-runtime-evidence';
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
    {
      provide: DATA_SCOPE_RUNTIME_EVIDENCE,
      useFactory: () => new LocalDataScopeRuntimeEvidence(),
    },
    {
      provide: DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC,
      useFactory: () => new LocalDataScopeRuntimeEvidence().getDiagnostic(),
    },
    AdminSessionService,
    AuthorizationPolicyService,
    EnterpriseSessionService,
    MiniappSessionService,
    RoutePermissionGuard,
  ],
  exports: [
    SESSION_SOURCE_DIAGNOSTIC,
    DATA_SCOPE_RUNTIME_EVIDENCE,
    DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC,
    PRODUCTION_POLICY_SOURCE,
    PRODUCTION_POLICY_SOURCE_DIAGNOSTIC,
    AdminSessionService,
    AuthorizationPolicyService,
    EnterpriseSessionService,
    MiniappSessionService,
    RoutePermissionGuard,
  ],
})
export class AuthModule {}
