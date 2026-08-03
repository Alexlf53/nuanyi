import { BadRequestException, Body, Controller, Get, Inject, Param, Post, Put, Req, Res } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import {
  CommitMiniappProfileAvatarUploadRequestDto,
  MiniappProfileAvatarDto,
  PrepareMiniappProfileAvatarUploadRequestDto,
} from '@nuanyi/shared-kernel';
import { MiniappResumeApplicationService } from '../resume/resume.application-service';
import {
  MiniappAddressProfileDto,
  MiniappAddressProfileReadDto,
} from '../resume/resume.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { MiniappProfileAvatarApplicationService } from './profile-avatar.application-service';

@Controller('miniapp/profile')
export class MiniappProfileController {
  constructor(
    @Inject(MiniappResumeApplicationService)
    private readonly resumeApplicationService: MiniappResumeApplicationService,
    @Inject(MiniappSessionService) private readonly miniappSessionService: MiniappSessionService,
    @Inject(MiniappProfileAvatarApplicationService)
    private readonly avatarApplicationService: MiniappProfileAvatarApplicationService,
  ) {}

  @Post('avatar/prepare')
  @RequireRoutePermission('miniapp.profile.avatar.write')
  async prepareAvatar(
    @Req() request: { requestContext: RequestContext },
    @Body() body: PrepareMiniappProfileAvatarUploadRequestDto,
  ) {
    return ok(await this.avatarApplicationService.prepareUpload(request.requestContext, body));
  }

  @Post('avatar')
  @RequireRoutePermission('miniapp.profile.avatar.write')
  commitAvatar(
    @Req() request: { requestContext: RequestContext },
    @Body() body: CommitMiniappProfileAvatarUploadRequestDto,
  ): Promise<ApiResponseDto<MiniappProfileAvatarDto>> {
    return this.avatarApplicationService.commitUpload(request.requestContext, body).then(ok);
  }

  @Get('avatar/file')
  @RequireRoutePermission('miniapp.profile.avatar.read')
  async readAvatar(
    @Req() request: { requestContext: RequestContext },
    @Res() response: { setHeader(name: string, value: string | number): void; send(body: Buffer): void },
  ): Promise<void> {
    const file = await this.avatarApplicationService.readCurrentFile(request.requestContext);
    response.setHeader('content-type', file.mimeType);
    response.setHeader('content-length', file.bytes.length);
    response.send(file.bytes);
  }

  @Get('avatar/thumbnail/:width')
  @RequireRoutePermission('miniapp.profile.avatar.read')
  async readAvatarThumbnail(
    @Req() request: { requestContext: RequestContext },
    @Param('width') width: string,
    @Res() response: { setHeader(name: string, value: string | number): void; send(body: Buffer): void },
  ): Promise<void> {
    const thumbnailWidth = parseThumbnailWidth(width, '头像缩略图尺寸无效');
    const file = await this.avatarApplicationService.readCurrentThumbnail(request.requestContext, thumbnailWidth);
    response.setHeader('content-type', file.mimeType);
    response.setHeader('content-length', file.bytes.length);
    response.send(file.bytes);
  }


  @Get('address')
  @RequireRoutePermission('miniapp.resume.current')
  async getCurrentAddressProfile(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappAddressProfileReadDto>> {
    return ok(await this.resumeApplicationService.getCurrentAddressProfile({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }));
  }

  @Put('address')
  @RequireRoutePermission('miniapp.resume.save')
  async saveCurrentAddressProfile(
    @Req() request: { requestContext: RequestContext },
    @Body() body: MiniappAddressProfileDto,
  ): Promise<ApiResponseDto<MiniappAddressProfileDto>> {
    return ok(await this.resumeApplicationService.saveCurrentAddressProfile({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, body));
  }
}

function parseThumbnailWidth(value: string, message: string): 128 | 256 {
  if (value === '128') return 128;
  if (value === '256') return 256;
  throw new BadRequestException(message);
}
