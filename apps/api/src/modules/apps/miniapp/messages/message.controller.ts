import { Controller, Get, Headers, Inject, Param, Post } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MiniappMessageApplicationService } from './message.application-service';
import {
  MiniappStationMessageDto,
  MiniappStationMessageReadAllDto,
  MiniappStationMessageUnreadCountDto,
} from './message.dto';

@Controller('miniapp/messages')
export class MiniappMessageController {
  constructor(
    @Inject(MiniappMessageApplicationService)
    private readonly applicationService: MiniappMessageApplicationService,
  ) {}

  @Get()
  list(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): Promise<ApiResponseDto<MiniappStationMessageDto[]>> {
    return this.applicationService.list({ userId }).then(ok);
  }

  @Get('unread-count')
  unreadCount(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): Promise<ApiResponseDto<MiniappStationMessageUnreadCountDto>> {
    return this.applicationService.unreadCount({ userId }).then(ok);
  }

  @Post(':messageId/read')
  markRead(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('messageId') messageId: string,
  ): Promise<ApiResponseDto<MiniappStationMessageDto>> {
    return this.applicationService.markRead({ userId }, messageId).then(ok);
  }

  @Post('read-all')
  markAllRead(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): Promise<ApiResponseDto<MiniappStationMessageReadAllDto>> {
    return this.applicationService.markAllRead({ userId }).then(ok);
  }
}
