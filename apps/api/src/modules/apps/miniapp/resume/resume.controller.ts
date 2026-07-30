import { Body, Controller, Delete, ForbiddenException, Get, Inject, Param, Post, Put, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappResumeApplicationService } from './resume.application-service';
import {
  CreateMiniappResumeAttachmentRequestDto,
  PrepareMiniappResumeAttachmentRequestDto,
  MiniappAddressDto,
  MiniappAddressReadDto,
  PrepareMiniappResumeAttachmentUploadResultDto,
  MiniappResumeAttachmentUploadResultDto,
  MiniappResumeDto,
  MiniappResumeAttachmentDto,
  SaveMiniappResumeRequestDto,
} from './resume.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';

@Controller('miniapp/resume')
export class MiniappResumeController {
  constructor(
    @Inject(MiniappResumeApplicationService)
    private readonly applicationService: MiniappResumeApplicationService,
  ) {}

  @Get('current')
  @RequireRoutePermission('miniapp.resume.current')
  async getCurrent(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappResumeDto>> {
    return ok(await this.applicationService.getCurrentRuntime({ userId: request.requestContext.actor.userId }));
  }

  @Put('current')
  @RequireRoutePermission('miniapp.resume.save')
  async saveCurrent(
    @Req() request: { requestContext: RequestContext },
    @Body() body: SaveMiniappResumeRequestDto,
  ): Promise<ApiResponseDto<MiniappResumeDto>> {
    return ok(await this.applicationService.saveCurrentRuntime({ userId: request.requestContext.actor.userId }, body));
  }

  @Get('/../address')
  @RequireRoutePermission('miniapp.resume.current')
  async getCurrentAddress(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappAddressReadDto>> {
    return ok(await this.applicationService.getCurrentAddress({ userId: request.requestContext.actor.userId }));
  }

  @Put('/../address')
  @RequireRoutePermission('miniapp.resume.save')
  async saveCurrentAddress(
    @Req() request: { requestContext: RequestContext },
    @Body() body: MiniappAddressDto,
  ): Promise<ApiResponseDto<MiniappAddressDto>> {
    return ok(await this.applicationService.saveCurrentAddress({ userId: request.requestContext.actor.userId }, body));
  }

  @Post('attachments/prepare')
  @RequireRoutePermission('miniapp.resume.attachments.write')
  async prepareUploadAttachment(
    @Req() request: { requestContext: RequestContext },
    @Body() body: PrepareMiniappResumeAttachmentRequestDto,
  ): Promise<ApiResponseDto<PrepareMiniappResumeAttachmentUploadResultDto>> {
    return ok(await this.applicationService.prepareUploadAttachment(request.requestContext, body));
  }

  @Post('attachments')
  @RequireRoutePermission('miniapp.resume.attachments.write')
  async uploadAttachment(
    @Req() request: { requestContext: RequestContext },
    @Body() body: CreateMiniappResumeAttachmentRequestDto,
  ): Promise<ApiResponseDto<MiniappResumeAttachmentUploadResultDto>> {
    return ok(await this.applicationService.uploadAttachment(request.requestContext, body));
  }

  @Get('attachments')
  @RequireRoutePermission('miniapp.resume.attachments.read')
  listAttachments(@Req() request: { requestContext: RequestContext }): Promise<ApiResponseDto<MiniappResumeAttachmentDto[]>> {
    return this.applicationService.listAttachments(request.requestContext).then(ok);
  }

  @Delete('attachments/:attachmentId')
  @RequireRoutePermission('miniapp.resume.attachments.write')
  async deleteAttachment(@Req() request: { requestContext: RequestContext }, @Param('attachmentId') attachmentId: string): Promise<ApiResponseDto<{ deleted: true }>> {
    await this.applicationService.deleteAttachment(request.requestContext, attachmentId);
    return ok({ deleted: true });
  }

  @Get('attachments/:attachmentId/download')
  @RequireRoutePermission('miniapp.resume.attachments.read')
  async downloadAttachment(@Req() request: { requestContext: RequestContext }, @Param('attachmentId') attachmentId: string): Promise<ApiResponseDto<{ downloadUrl: string }>> {
    const attachments = await this.applicationService.listAttachments(request.requestContext);
    const attachment = attachments.find((item) => item.attachmentId === attachmentId);
    if (!attachment) throw new ForbiddenException({ success: false, error: { code: 'MINIAPP_RESUME_ATTACHMENT_SCOPE_DENIED', message: '无权访问当前附件' } });
    return ok({ downloadUrl: attachment.downloadUrl });
  }
}
