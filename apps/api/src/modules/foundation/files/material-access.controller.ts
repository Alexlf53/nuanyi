import { Body, Controller, Get, Headers, Inject, Param, Post, Res } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../common/dto/api-response.dto';
import { AdminSessionService } from '../auth/admin-session.service';
import { MiniappSessionService } from '../auth/miniapp-session.service';
import { DevMaterialUploadBody, DevMaterialUploadResult } from './material-access';
import { MaterialAccessService } from './material-access.service';

interface RedirectResponse {
  redirect(status: number, url: string): void;
}

@Controller('materials')
export class MaterialAccessController {
  constructor(
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService,
  ) {}

  @Get(':materialId/admin')
  async getForAdmin(
    @Param('materialId') materialId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Headers('cookie') cookie: string | undefined,
    @Res() response: RedirectResponse,
  ): Promise<void> {
    const session = this.adminSessionService.resolve({ accountId, authorization, cookie });
    const resolved = await this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.accountId,
      actorType: 'platform_admin',
      source: 'admin',
    });

    response.redirect(302, resolved.url);
  }

  @Get(':materialId/miniapp')
  async getForMiniapp(
    @Param('materialId') materialId: string,
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Res() response: RedirectResponse,
  ): Promise<void> {
    const session = this.miniappSessionService.resolve({ userId });
    const resolved = await this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.userId,
      actorType: 'miniapp_user',
      source: 'miniapp',
    });

    response.redirect(302, resolved.url);
  }

  @Post('uploads/dev/:userId/:fileName')
  async uploadDevMaterial(
    @Param('userId') userId: string,
    @Param('fileName') fileName: string,
    @Body() body: DevMaterialUploadBody = {},
  ): Promise<ApiResponseDto<DevMaterialUploadResult>> {
    return ok(this.materialAccessService.createDevUploadResult({
      userId,
      fileName,
      mimeType: body.mimeType,
      fileSize: body.fileSize,
    }));
  }
}
