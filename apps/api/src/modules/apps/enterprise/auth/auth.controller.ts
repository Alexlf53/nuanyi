import { Body, Controller, Inject, Post } from '@nestjs/common';
import { AuthDomainService } from '../../../domain/auth/auth.domain-service';

@Controller('enterprise/auth')
export class EnterpriseAuthController {
  constructor(@Inject(AuthDomainService) private readonly auth: AuthDomainService) {}

  @Post('send-sms-code')
  sendCode(@Body() body: { phone: string; scene: 'login' | 'reset' }) {
    return this.auth.sendCode('enterprise', body.scene, body.phone);
  }

  @Post('login/password')
  loginWithPassword(@Body() body: { phone: string; password: string }) {
    return this.auth.loginWithPassword('enterprise', body.phone, body.password);
  }

  @Post('login')
  login(@Body() body: { phone?: string; account?: string; password: string }) {
    return this.auth.loginWithPassword('enterprise', body.phone ?? body.account ?? '', body.password);
  }

  @Post('login/sms')
  loginWithSms(@Body() body: { phone: string; code: string }) {
    return this.auth.loginWithCode('enterprise', body.phone, body.code);
  }

  @Post('reset-password')
  resetPassword(@Body() body: { phone: string; code: string; nextPassword: string }) {
    return this.auth.resetPasswordByCode('enterprise', body.phone, body.code, body.nextPassword);
  }
}
