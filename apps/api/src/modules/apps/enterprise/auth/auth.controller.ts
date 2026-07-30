import { Body, Controller, Get, Inject, Post, Req } from '@nestjs/common';
import { EnterpriseCurrentAuthIdentityDto } from '@nuanyi/shared-kernel';
import { ok, ApiResponseDto } from '../../../../common/dto/api-response.dto';
import { AuthDomainService } from '../../../domain/auth/auth.domain-service';
import { createAuthHttpException } from '../../../foundation/auth/auth-error-response';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AllowUnverifiedEnterprise, RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { EnterpriseCurrentAuthIdentityApplicationService } from './current-auth-identity.application-service';

@Controller('enterprise/auth')
export class EnterpriseAuthController {
  constructor(
    @Inject(AuthDomainService) private readonly auth: AuthDomainService,
    @Inject(EnterpriseSessionService) private readonly sessions: EnterpriseSessionService,
    @Inject(EnterpriseCurrentAuthIdentityApplicationService)
    private readonly currentIdentity: EnterpriseCurrentAuthIdentityApplicationService,
  ) {}

  @Get('me')
  @RequireRoutePermission('enterprise.auth.current.read')
  @AllowUnverifiedEnterprise()
  async getCurrentIdentity(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<EnterpriseCurrentAuthIdentityDto>> {
    return ok(await this.currentIdentity.getCurrent(request.requestContext));
  }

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

  @Post('change-password/current')
  @RequireRoutePermission('enterprise.auth.current.changePassword')
  @AllowUnverifiedEnterprise()
  changeCurrentPassword(@Req() request: { requestContext: RequestContext }, @Body() body: { nextPassword: string }) {
    const session = this.sessions.fromRequestContext(request.requestContext);
    if (!session.accountId) {
      throw createAuthHttpException(401, 'AUTH_ENTERPRISE_SESSION_REQUIRED', '企业登录状态必填');
    }
    return this.auth.changePasswordWithSession('enterprise', session.accountId, body.nextPassword);
  }
}
