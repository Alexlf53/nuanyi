import { BadRequestException, Controller, Delete, Get, Headers, Inject, Param, Post, Req, Res } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../common/dto/api-response.dto';
import { AdminSessionService } from '../auth/admin-session.service';
import { EnterpriseSessionService } from '../auth/enterprise-session.service';
import { MiniappSessionService } from '../auth/miniapp-session.service';
import { DevMaterialUploadResult } from './material-access';
import { MaterialAccessService } from './material-access.service';
import { createAuthHttpException } from '../auth/auth-error-response';
import { AllowUnverifiedEnterprise, RequireRoutePermission } from '../auth/route-permission.decorator';
import { RequestContext } from '../auth/request-context';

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
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService,
    @Inject(EnterpriseSessionService)
    private readonly enterpriseSessionService: EnterpriseSessionService = new EnterpriseSessionService(),
  ) {}

  @Get(':materialId/admin')
  @RequireRoutePermission('admin.materials.read')
  async getForAdmin(
    @Param('materialId') materialId: string,
    @Req() request: { requestContext: RequestContext },
    @Res() response: RedirectResponse,
  ): Promise<void> {
    const session = this.adminSessionService.fromRequestContext(request.requestContext);
    const resolved = await this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.accountId,
      actorType: 'platform_admin',
      source: 'admin',
    });

    this.writeResolvedMaterial(response, resolved);
  }

  @Get(':materialId/miniapp')
  @RequireRoutePermission('miniapp.materials.read')
  async getForMiniapp(
    @Param('materialId') materialId: string,
    @Req() request: { requestContext: RequestContext },
    @Res() response: RedirectResponse,
  ): Promise<void> {
    const session = this.miniappSessionService.fromRequestContext(request.requestContext);
    const resolved = await this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.userId,
      actorType: 'miniapp_user',
      source: 'miniapp',
    });

    this.writeResolvedMaterial(response, resolved);
  }

  @Get(':materialId/enterprise')
  @RequireRoutePermission('enterprise.materials.read')
  async getForEnterprise(
    @Param('materialId') materialId: string,
    @Req() request: { requestContext: RequestContext },
    @Res() response: RedirectResponse,
  ): Promise<void> {
    const session = this.enterpriseSessionService.fromRequestContext(request.requestContext);
    const resolved = await this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.accountId ?? session.companyId,
      actorType: 'enterprise_account',
      source: 'enterprise',
      companyId: session.companyId,
    });

    this.writeResolvedMaterial(response, resolved);
  }

  @Get(':materialId/company')
  @AllowUnverifiedEnterprise()
  @RequireRoutePermission('enterprise.companyMaterials.read')
  async getCompanyProfileMaterial(
    @Param('materialId') materialId: string,
    @Req() request: { requestContext: RequestContext },
    @Res() response: RedirectResponse,
  ): Promise<void> {
    const session = this.enterpriseSessionService.fromRequestContext(request.requestContext);
    const resolved = await this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.accountId ?? session.companyId,
      actorType: 'enterprise_account',
      source: 'enterprise',
      companyId: session.companyId,
    });

    this.writeResolvedMaterial(response, resolved);
  }

  @Get(':materialId/company/thumbnail/:width')
  @AllowUnverifiedEnterprise()
  @RequireRoutePermission('enterprise.companyMaterials.read')
  async getCompanyProfileThumbnail(
    @Param('materialId') materialId: string,
    @Param('width') width: string,
    @Req() request: { requestContext: RequestContext },
    @Res() response: RedirectResponse,
  ): Promise<void> {
    const session = this.enterpriseSessionService.fromRequestContext(request.requestContext);
    const resolved = await this.materialAccessService.resolveControlledThumbnailRoute({
      materialId,
      actorId: session.accountId ?? session.companyId,
      actorType: 'enterprise_account',
      source: 'enterprise',
      companyId: session.companyId,
    }, parseThumbnailWidth(width));
    this.writeResolvedMaterial(response, resolved);
  }

  @Post('uploads/dev/:userId/:fileName')
  async uploadDevMaterial(
    @Param('userId') userId: string,
    @Param('fileName') fileName: string,
    @Headers('x-upload-token') uploadToken?: string,
    @Req() request?: AsyncIterable<Buffer | string>,
  ): Promise<ApiResponseDto<DevMaterialUploadResult>> {
    if (!uploadToken) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_TOKEN_INVALID', '开发态上传凭证无效');
    }
    return ok(await this.materialAccessService.storeDevUpload(uploadToken, userId, fileName, await readRequestBytes(request)));
  }

  @Delete('uploads/dev')
  async deleteDevMaterial(@Headers('x-upload-token') uploadToken: string | undefined): Promise<ApiResponseDto<{ deleted: true }>> {
    await this.materialAccessService.deleteDevUpload(uploadToken ?? '');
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

function parseThumbnailWidth(value: string): 128 | 256 {
  if (value === '128') return 128;
  if (value === '256') return 256;
  throw new BadRequestException('材料缩略图尺寸无效');
}

async function readRequestBytes(request: AsyncIterable<Buffer | string> | undefined): Promise<Buffer> {
  if (!request) {
    throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_REQUEST_REQUIRED', '开发态上传请求无效');
  }
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}
