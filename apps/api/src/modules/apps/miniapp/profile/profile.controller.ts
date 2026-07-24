import { Body, Controller, Get, Inject, Post, Put, Req, Res } from '@nestjs/common';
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
  MiniappCurrentJobExpectationProfileDto,
  SaveMiniappJobExpectationSegmentRequestDto,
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

  @Get('avatar')
  @RequireRoutePermission('miniapp.profile.avatar.read')
  getAvatar(@Req() request: { requestContext: RequestContext }): Promise<ApiResponseDto<MiniappProfileAvatarDto | null>> {
    return this.avatarApplicationService.getCurrent(request.requestContext).then(ok);
  }

  @Post('avatar/prepare')
  @RequireRoutePermission('miniapp.profile.avatar.write')
  prepareAvatar(
    @Req() request: { requestContext: RequestContext },
    @Body() body: PrepareMiniappProfileAvatarUploadRequestDto,
  ) {
    return ok(this.avatarApplicationService.prepareUpload(request.requestContext, body));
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

  @Get('job-expectation')
  @RequireRoutePermission('miniapp.jobExpectations.current')
  getCurrentJobExpectationProfile(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappCurrentJobExpectationProfileDto>> {
    return this.resumeApplicationService.getCurrentJobExpectation({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }).then(ok);
  }

  @Put('job-expectation')
  @RequireRoutePermission('miniapp.jobExpectations.current.update')
  async saveCurrentJobExpectationProfile(
    @Req() request: { requestContext: RequestContext },
    @Body() body: SaveMiniappJobExpectationSegmentRequestDto,
  ): Promise<ApiResponseDto<MiniappCurrentJobExpectationProfileDto>> {
    return ok(await this.resumeApplicationService.saveCurrentJobExpectationSegment({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, body));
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
