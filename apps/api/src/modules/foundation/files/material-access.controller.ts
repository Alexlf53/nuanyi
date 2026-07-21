import { Body, Controller, Delete, Get, Headers, Inject, Param, Post, Req, Res } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../common/dto/api-response.dto';
import { AdminSessionService } from '../auth/admin-session.service';
import { EnterpriseSessionService } from '../auth/enterprise-session.service';
import { MiniappSessionService } from '../auth/miniapp-session.service';
import { DevMaterialUploadBody, DevMaterialUploadResult } from './material-access';
import { MaterialAccessService } from './material-access.service';
import { createAuthHttpException } from '../auth/auth-error-response';

interface RedirectResponse {
  redirect(status: number, url: string): void;
  setHeader?(name: string, value: string | number): void;
  send?(body: Buffer): void;
}

@Controller('materials')
export class MaterialAccessController {
  constructor(
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
    @Inject(EnterpriseSessionService)
    private readonly enterpriseSessionService: EnterpriseSessionService,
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

    this.writeResolvedMaterial(response, resolved);
  }

  @Get(':materialId/miniapp')
  async getForMiniapp(
    @Param('materialId') materialId: string,
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Headers('cookie') cookie: string | undefined,
    @Res() response: RedirectResponse,
  ): Promise<void> {
    const session = await this.miniappSessionService.resolveAsync({ userId, authorization, cookie });
    const resolved = await this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.userId,
      actorType: 'miniapp_user',
      source: 'miniapp',
    });

    this.writeResolvedMaterial(response, resolved);
  }

  @Get(':materialId/enterprise')
  async getForEnterprise(
    @Param('materialId') materialId: string,
    @Headers('x-enterprise-session-company-id') companyId: string | undefined,
    @Headers('x-enterprise-session-account-id') accountId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Headers('cookie') cookie: string | undefined,
    @Res() response: RedirectResponse,
  ): Promise<void> {
    const session = await this.enterpriseSessionService.resolveAsync({
      companyId,
      accountId,
      authorization,
      cookie,
    });
    const resolved = await this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.accountId ?? session.companyId,
      actorType: 'enterprise_account',
      source: 'enterprise',
      companyId: session.companyId,
    });

    this.writeResolvedMaterial(response, resolved);
  }

  @Post('uploads/dev/:userId/:fileName')
  async uploadDevMaterial(
    @Param('userId') userId: string,
    @Param('fileName') fileName: string,
    @Body() body: DevMaterialUploadBody = {},
    @Headers('x-upload-token') uploadToken?: string,
    @Req() request?: AsyncIterable<Buffer | string>,
  ): Promise<ApiResponseDto<DevMaterialUploadResult>> {
    if (!uploadToken) {
      if (request) {
        throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_TOKEN_INVALID', '开发态上传凭证无效');
      }
      return ok(this.materialAccessService.createDevUploadResult({ userId, fileName, mimeType: body.mimeType, fileSize: body.fileSize }));
    }
    return ok(this.materialAccessService.storeDevUpload(uploadToken, userId, fileName, await readRequestBytes(request)));
  }

  @Delete('uploads/dev')
  deleteDevMaterial(@Headers('x-upload-token') uploadToken: string | undefined): ApiResponseDto<{ deleted: true }> {
    this.materialAccessService.deleteDevUpload(uploadToken ?? '');
    return ok({ deleted: true });
  }

  private writeResolvedMaterial(response: RedirectResponse, resolved: Awaited<ReturnType<MaterialAccessService['resolveControlledRoute']>>): void {
    if (resolved.mode === 'redirect') {
      response.redirect(302, resolved.url);
      return;
    }
    response.setHeader?.('content-type', resolved.mimeType);
    response.setHeader?.('content-length', resolved.bytes.length);
    response.send?.(resolved.bytes);
  }
}

async function readRequestBytes(request: AsyncIterable<Buffer | string> | undefined): Promise<Buffer> {
  if (!request) return Buffer.alloc(0);
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}
