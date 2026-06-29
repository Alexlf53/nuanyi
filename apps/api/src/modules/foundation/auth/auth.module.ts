import { Module } from '@nestjs/common';
import { AdminSessionService } from './admin-session.service';
import { EnterpriseSessionService } from './enterprise-session.service';

@Module({
  providers: [AdminSessionService, EnterpriseSessionService],
  exports: [AdminSessionService, EnterpriseSessionService]
})
export class AuthModule {}
