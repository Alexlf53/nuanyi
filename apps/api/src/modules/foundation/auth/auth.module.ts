import { Module } from '@nestjs/common';
import { AdminSessionService } from './admin-session.service';
import { EnterpriseSessionService } from './enterprise-session.service';
import { MiniappSessionService } from './miniapp-session.service';
import { HeaderSessionAdapter, SESSION_ADAPTER } from './session-adapter';

@Module({
  providers: [
    {
      provide: SESSION_ADAPTER,
      useClass: HeaderSessionAdapter,
    },
    AdminSessionService,
    EnterpriseSessionService,
    MiniappSessionService,
  ],
  exports: [AdminSessionService, EnterpriseSessionService, MiniappSessionService],
})
export class AuthModule {}
