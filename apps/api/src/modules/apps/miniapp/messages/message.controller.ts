import { Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappMessageApplicationService } from './message.application-service';
import {
  MiniappStationMessageDto,
  MiniappStationMessagePageDto,
  MiniappStationMessagePageQueryDto,
  MiniappStationMessageReadAllDto,
  MiniappStationMessageUnreadCountDto,
} from './message.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';

@Controller('miniapp/messages')
export class MiniappMessageController {
  constructor(
    @Inject(MiniappMessageApplicationService)
    private readonly applicationService: MiniappMessageApplicationService,
    @Inject(MiniappSessionService) private readonly miniappSessionService: MiniappSessionService,
  ) {}

  @Get()
  @RequireRoutePermission('miniapp.messages.list')
  list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: MiniappStationMessagePageQueryDto,
  ): Promise<ApiResponseDto<MiniappStationMessagePageDto>> {
    return this.applicationService.list({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, query).then(ok);
  }

  @Get('unread-count')
  @RequireRoutePermission('miniapp.messages.list')
  unreadCount(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappStationMessageUnreadCountDto>> {
    return this.applicationService.unreadCount({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }).then(ok);
  }

  @Post(':messageId/read')
  @RequireRoutePermission('miniapp.messages.list')
  markRead(
    @Req() request: { requestContext: RequestContext },
    @Param('messageId') messageId: string,
  ): Promise<ApiResponseDto<MiniappStationMessageDto>> {
    return this.applicationService.markRead({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, messageId).then(ok);
  }

  @Post('read-all')
  @RequireRoutePermission('miniapp.messages.list')
  markAllRead(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappStationMessageReadAllDto>> {
    return this.applicationService.markAllRead({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }).then(ok);
  }
}
