import { Module } from '@nestjs/common';
import { AuthDomainService } from './auth.domain-service';
import { AuthModule } from '../../foundation/auth/auth.module';
import { RBAC_PERMISSION_SOURCE } from '../../foundation/auth/rbac-permission-source';
import type { RbacPermissionSourcePort } from '../../foundation/auth/rbac-permission-source';
import { AuthRepository } from '../../foundation/auth/auth.repository';

@Module({
  imports: [AuthModule],
  providers: [
    {
      provide: AuthDomainService,
      useFactory: (repo: AuthRepository, rbacPermissionSource: RbacPermissionSourcePort) =>
        new AuthDomainService(repo, rbacPermissionSource),
      inject: [AuthRepository, RBAC_PERMISSION_SOURCE],
    },
  ],
  exports: [AuthDomainService],
})
export class MinimalAuthDomainModule {}
