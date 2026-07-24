import { Module } from '@nestjs/common';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { AdminSessionService } from './admin-session.service';
import { PrismaService } from '../database/prisma.service';
import { DatabaseModule } from '../database/database.module';
import { AuthRepository } from './auth.repository';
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
  RuntimeAuthSessionSource,
  SESSION_ADAPTER,
  SESSION_SOURCE_DIAGNOSTIC,
  createSessionAdapterForMode,
  createSessionSourceDiagnostic,
  resolveSessionSourceMode,
} from './session-adapter';
import {
  RBAC_PERMISSION_SOURCE,
  createRbacPermissionSourceProviderForMode,
} from './rbac-permission-source';
import type { RbacPermissionSourcePort } from './rbac-permission-source';

@Module({
  imports: [DatabaseModule, AuditLogModule],
  providers: [
    {
      provide: SESSION_ADAPTER,
      useFactory: (authRepository: AuthRepository, rbacPermissionSource: RbacPermissionSourcePort) => {
        const realSessionSource = new RuntimeAuthSessionSource(authRepository, rbacPermissionSource);
        const mode = resolveSessionSourceMode();

        return createSessionAdapterForMode(mode, process.env, realSessionSource);
      },
      inject: [AuthRepository, RBAC_PERMISSION_SOURCE],
    },
    {
      provide: SESSION_SOURCE_DIAGNOSTIC,
      inject: [AuthRepository, RBAC_PERMISSION_SOURCE],
      useFactory: (authRepository: AuthRepository, rbacPermissionSource: RbacPermissionSourcePort) =>
        createSessionSourceDiagnostic({ realSessionSource: new RuntimeAuthSessionSource(authRepository, rbacPermissionSource) }),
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
    {
      provide: RBAC_PERMISSION_SOURCE,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createRbacPermissionSourceProviderForMode(prisma),
    },
    AdminSessionService,
    { provide: AuthRepository, useFactory: (prisma: PrismaService) => new AuthRepository(prisma), inject: [PrismaService] },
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
    RBAC_PERMISSION_SOURCE,
    AuthRepository,
    AdminSessionService,
    AuthorizationPolicyService,
    EnterpriseSessionService,
    MiniappSessionService,
    RoutePermissionGuard,
  ],
})
export class AuthModule {}
