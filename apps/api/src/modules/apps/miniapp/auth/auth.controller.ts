import { Body, Controller, Inject, Post, Req } from '@nestjs/common';
import { AuthDomainService } from '../../../domain/auth/auth.domain-service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { MiniappSmsLoginResponseDto } from '@nuanyi/shared-kernel';

@Controller('miniapp/auth')
export class MiniappAuthController {
  constructor(@Inject(AuthDomainService) private readonly auth: AuthDomainService, @Inject(MiniappSessionService) private readonly miniappSessionService: MiniappSessionService) {}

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
  loginWithSms(@Body() body: { phone: string; code: string }): Promise<MiniappSmsLoginResponseDto> {
    return this.auth.loginMiniappWithCode(body.phone, body.code);
  }

  @Post('reset-password')
  resetPassword(@Body() body: { phone: string; code: string; nextPassword: string }) {
    return this.auth.resetPasswordByCode('miniapp', body.phone, body.code, body.nextPassword);
  }

  @Post('reset-password/current')
  @RequireRoutePermission('miniapp.auth.current.reset')
  resetCurrentPassword(
    @Req() request: { requestContext: RequestContext },
    @Body() body: { code: string; nextPassword: string },
  ) {
    const session = this.miniappSessionService.fromRequestContext(request.requestContext);
    return this.auth.resetPasswordWithSession('miniapp', session.accountId, session.userId, body.code, body.nextPassword);
  }

  @Post('change-password/current')
  @RequireRoutePermission('miniapp.auth.current.reset')
  changeCurrentPassword(
    @Req() request: { requestContext: RequestContext },
    @Body() body: { nextPassword: string },
  ) {
    const session = this.miniappSessionService.fromRequestContext(request.requestContext);
    return this.auth.changePasswordWithSession('miniapp', session.accountId, body.nextPassword);
  }
}
