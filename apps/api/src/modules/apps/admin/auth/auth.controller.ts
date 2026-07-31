import { BadRequestException, Body, Controller, Get, Inject, Post, Req } from '@nestjs/common';
import type { AdminCurrentAuthIdentityDto, AdminCurrentPasswordChangeDto } from '@nuanyi/shared-kernel';
import { ok, ApiResponseDto } from '../../../../common/dto/api-response.dto';
import { AuthDomainService } from '../../../domain/auth/auth.domain-service';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { createAuthHttpException } from '../../../foundation/auth/auth-error-response';
import { AdminCurrentAuthIdentityApplicationService } from './current-auth-identity.application-service';

@Controller('admin/auth')
export class AdminAuthController {
  constructor(
    @Inject(AuthDomainService) private readonly auth: AuthDomainService,
    @Inject(AdminSessionService) private readonly sessions: AdminSessionService,
    @Inject(AdminCurrentAuthIdentityApplicationService)
    private readonly currentIdentity: AdminCurrentAuthIdentityApplicationService,
  ) {}

  @Get('me')
  @RequireRoutePermission('admin.auth.current.read')
  async getCurrentIdentity(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<AdminCurrentAuthIdentityDto>> {
    return ok(await this.currentIdentity.getCurrent(request.requestContext));
  }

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

  @Post('change-password/current')
  @RequireRoutePermission('admin.auth.current.changePassword')
  async changeCurrentPassword(
    @Req() request: { requestContext: RequestContext },
    @Body() body: AdminCurrentPasswordChangeDto,
  ) {
    const session = this.sessions.fromRequestContext(request.requestContext);
    if (!session.accountId) {
      throw createAuthHttpException(401, 'AUTH_ADMIN_SESSION_REQUIRED', '平台登录状态必填');
    }
    return ok(await this.auth.changePasswordWithCurrentPassword('admin', session.accountId, requireCurrentPassword(body), requireNewPassword(body)));
  }
}

function requireCurrentPassword(body: AdminCurrentPasswordChangeDto | undefined | null): string {
  if (!body || typeof body.currentPassword !== 'string') {
    throw invalidAdminAuthBody();
  }
  return body.currentPassword;
}

function requireNewPassword(body: AdminCurrentPasswordChangeDto | undefined | null): string {
  if (!body || typeof body.newPassword !== 'string') {
    throw invalidAdminAuthBody();
  }
  return body.newPassword;
}

function invalidAdminAuthBody(): BadRequestException {
  return new BadRequestException({ success: false, error: { code: 'ADMIN_AUTH_INVALID_BODY', message: '认证请求体无效' } });
}
