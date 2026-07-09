import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { MiniappApplicationApplicationService } from './application.application-service';
import {
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationRecordDetailDto,
  MiniappApplicationRecordListItemDto,
  MiniappApplicationPrecheckRequestDto,
  MiniappApplicationPrecheckResultDto,
} from './application.dto';

@Controller('miniapp/applications')
export class MiniappApplicationController {
  constructor(
    @Inject(MiniappApplicationApplicationService)
    private readonly applicationService: MiniappApplicationApplicationService,
  ) {}

  @Post('precheck')
  precheck(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappApplicationPrecheckRequestDto,
  ): ApiResponseDto<MiniappApplicationPrecheckResultDto> {
    return ok(this.applicationService.precheck({ userId }, body));
  }

  @Get()
  list(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Query() query: { page?: string; pageSize?: string },
  ): ApiResponseDto<PageResponseDto<MiniappApplicationRecordListItemDto>> {
    return ok(this.applicationService.list({ userId }, query));
  }

  @Get(':applicationId')
  get(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('applicationId') applicationId: string,
  ): ApiResponseDto<MiniappApplicationRecordDetailDto> {
    return ok(this.applicationService.getDetail({ userId }, applicationId));
  }

  @Post()
  async create(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappApplicationCreateRequestDto,
  ): Promise<ApiResponseDto<MiniappApplicationCreateResultDto>> {
    return ok(await this.applicationService.create({ userId }, body));
  }
}
