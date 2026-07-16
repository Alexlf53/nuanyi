import { Module } from '@nestjs/common';
import { AuthDomainService } from './auth.domain-service';
import { AuthRepository } from '../../foundation/auth/auth.repository';
import { AuthModule } from '../../foundation/auth/auth.module';
import { DatabaseModule } from '../../foundation/database/database.module';
import { PrismaService } from '../../foundation/database/prisma.service';
import { RBAC_PERMISSION_SOURCE } from '../../foundation/auth/rbac-permission-source';
import type { RbacPermissionSourcePort } from '../../foundation/auth/rbac-permission-source';

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [
    { provide: AuthRepository, useFactory: (prisma: PrismaService) => new AuthRepository(prisma), inject: [PrismaService] },
    {
      provide: AuthDomainService,
      useFactory: (repo: AuthRepository, rbacPermissionSource: RbacPermissionSourcePort) =>
        new AuthDomainService(repo, rbacPermissionSource),
      inject: [AuthRepository, RBAC_PERMISSION_SOURCE],
    },
  ],
  exports: [AuthDomainService, AuthRepository],
})
export class MinimalAuthDomainModule {}
