import { Module } from '@nestjs/common';
import { AuthDomainService } from './auth.domain-service';
import { AuthRepository } from '../../foundation/auth/auth.repository';
import { DatabaseModule } from '../../foundation/database/database.module';
import { PrismaService } from '../../foundation/database/prisma.service';

@Module({
  imports: [DatabaseModule],
  providers: [
    { provide: AuthRepository, useFactory: (prisma: PrismaService) => new AuthRepository(prisma), inject: [PrismaService] },
    {
      provide: AuthDomainService,
      useFactory: (repo: AuthRepository) => new AuthDomainService(repo),
      inject: [AuthRepository],
    },
  ],
  exports: [AuthDomainService, AuthRepository],
})
export class MinimalAuthDomainModule {}
