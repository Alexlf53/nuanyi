import { Module } from '@nestjs/common';
import { AdminSessionService } from './admin-session.service';
import { EnterpriseSessionService } from './enterprise-session.service';
import { MiniappSessionService } from './miniapp-session.service';

@Module({
  providers: [AdminSessionService, EnterpriseSessionService, MiniappSessionService],
  exports: [AdminSessionService, EnterpriseSessionService, MiniappSessionService],
})
export class AuthModule {}
