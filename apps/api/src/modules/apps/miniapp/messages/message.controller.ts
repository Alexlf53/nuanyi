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

@Controller('miniapp/messages')
export class MiniappMessageController {
  constructor(
    @Inject(MiniappMessageApplicationService)
    private readonly applicationService: MiniappMessageApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('miniapp.messages.list')
  list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: MiniappStationMessagePageQueryDto,
  ): Promise<ApiResponseDto<MiniappStationMessagePageDto>> {
    return this.applicationService.list({ userId: request.requestContext.actor.userId }, query).then(ok);
  }

  @Get('unread-count')
  unreadCount(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappStationMessageUnreadCountDto>> {
    return this.applicationService.unreadCount({ userId: request.requestContext.actor.userId }).then(ok);
  }

  @Post(':messageId/read')
  markRead(
    @Req() request: { requestContext: RequestContext },
    @Param('messageId') messageId: string,
  ): Promise<ApiResponseDto<MiniappStationMessageDto>> {
    return this.applicationService.markRead({ userId: request.requestContext.actor.userId }, messageId).then(ok);
  }

  @Post('read-all')
  markAllRead(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<MiniappStationMessageReadAllDto>> {
    return this.applicationService.markAllRead({ userId: request.requestContext.actor.userId }).then(ok);
  }
}
