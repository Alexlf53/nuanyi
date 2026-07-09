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
  ): ApiResponseDto<MiniappStationMessageDto[]> {
    return ok(this.applicationService.list({ userId }));
  }

  @Get('unread-count')
  unreadCount(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappStationMessageUnreadCountDto> {
    return ok(this.applicationService.unreadCount({ userId }));
  }

  @Post(':messageId/read')
  markRead(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('messageId') messageId: string,
  ): ApiResponseDto<MiniappStationMessageDto> {
    return ok(this.applicationService.markRead({ userId }, messageId));
  }

  @Post('read-all')
  markAllRead(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): ApiResponseDto<MiniappStationMessageReadAllDto> {
    return ok(this.applicationService.markAllRead({ userId }));
  }
}
