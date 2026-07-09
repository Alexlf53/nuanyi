import { Body, Controller, Inject, Post } from '@nestjs/common';
import { AuthDomainService } from '../../../domain/auth/auth.domain-service';

@Controller('admin/auth')
export class AdminAuthController {
  constructor(@Inject(AuthDomainService) private readonly auth: AuthDomainService) {}

  @Post('send-sms-code')
  sendCode(@Body() body: { phone: string; scene: 'login' | 'reset' }) {
    return this.auth.sendCode('admin', body.scene, body.phone);
  }

  @Post('login/password')
  loginWithPassword(@Body() body: { credential: string; password: string }) {
    return this.auth.loginWithPassword('admin', body.credential, body.password);
  }

  @Post('login')
  login(@Body() body: { credential?: string; account?: string; password: string }) {
    return this.auth.loginWithPassword('admin', body.credential ?? body.account ?? '', body.password);
  }

  @Post('login/sms')
  loginWithSms(@Body() body: { phone: string; code: string }) {
    return this.auth.loginWithCode('admin', body.phone, body.code);
  }

  @Post('reset-password')
  resetPassword(@Body() body: { phone: string; code: string; nextPassword: string }) {
    return this.auth.resetPasswordByCode('admin', body.phone, body.code, body.nextPassword);
  }
}
