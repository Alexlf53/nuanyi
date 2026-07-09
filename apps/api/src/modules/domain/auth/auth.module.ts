import { Module } from '@nestjs/common';
import { AuthDomainService } from './auth.domain-service';
import { AuthRepository } from './auth.repository';

@Module({
  providers: [
    AuthRepository,
    {
      provide: AuthDomainService,
      useFactory: (repo: AuthRepository) => new AuthDomainService(repo),
      inject: [AuthRepository],
    },
  ],
  exports: [AuthDomainService, AuthRepository],
})
export class MinimalAuthDomainModule {}
