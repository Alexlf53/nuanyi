import { Module } from '@nestjs/common';
import { AuthDomainService } from './auth.domain-service';
import { AuthModule } from '../../foundation/auth/auth.module';
import { RBAC_PERMISSION_SOURCE } from '../../foundation/auth/rbac-permission-source';
import type { RbacPermissionSourcePort } from '../../foundation/auth/rbac-permission-source';
import { AuthRepository } from '../../foundation/auth/auth.repository';
import { AuditLogModule } from '../../foundation/audit-log/audit-log.module';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../foundation/audit-log/audit-log-writer';

@Module({
  imports: [AuthModule, AuditLogModule],
  providers: [
    {
      provide: AuthDomainService,
      useFactory: (repo: AuthRepository, rbacPermissionSource: RbacPermissionSourcePort, auditLogWriter: AuditLogWriterPort) =>
        new AuthDomainService(repo, rbacPermissionSource, auditLogWriter),
      inject: [AuthRepository, RBAC_PERMISSION_SOURCE, AUDIT_LOG_WRITER],
    },
  ],
  exports: [AuthDomainService],
})
export class MinimalAuthDomainModule {}
