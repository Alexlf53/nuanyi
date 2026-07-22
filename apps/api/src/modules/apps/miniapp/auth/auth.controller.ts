import { Body, Controller, Inject, Post, Req } from '@nestjs/common';
import { AuthDomainService } from '../../../domain/auth/auth.domain-service';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('miniapp/auth')
export class MiniappAuthController {
  constructor(@Inject(AuthDomainService) private readonly auth: AuthDomainService) {}

  @Post('send-sms-code')
  sendCode(@Body() body: { phone: string; scene: 'login' | 'reset' }) {
    return this.auth.sendCode('miniapp', body.scene, body.phone);
  }

  @Post('login/password')
  loginWithPassword(@Body() body: { phone: string; password: string }) {
    return this.auth.loginWithPassword('miniapp', body.phone, body.password);
  }

  @Post('login')
  login(@Body() body: { phone?: string; account?: string; password: string }) {
    return this.auth.loginWithPassword('miniapp', body.phone ?? body.account ?? '', body.password);
  }

  @Post('login/sms')
  loginWithSms(@Body() body: { phone: string; code: string }) {
    return this.auth.loginWithCode('miniapp', body.phone, body.code);
  }

  @Post('reset-password')
  resetPassword(@Body() body: { phone: string; code: string; nextPassword: string }) {
    return this.auth.resetPasswordByCode('miniapp', body.phone, body.code, body.nextPassword);
  }

  @Post('reset-password/current')
  resetCurrentPassword(
    @Req() request: { requestContext: RequestContext },
    @Body() body: { code: string; nextPassword: string },
  ) {
    return this.auth.resetPasswordWithSession('miniapp', request.requestContext.actor.userId ?? '', body.code, body.nextPassword);
  }
}
