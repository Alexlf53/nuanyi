import { Body, Controller, Get, Headers, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { PageResponseDto } from '../../../../common/dto/pagination.dto';
import { MiniappApplicationApplicationService } from './application.application-service';
import {
  MiniappApplicationCancelRequestDto,
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationRecordDetailDto,
  MiniappApplicationRecordListItemDto,
  MiniappApplicationPrecheckRequestDto,
  MiniappApplicationPrecheckResultDto,
} from './application.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { MiniappRecordDateQueryDto } from '@nuanyi/shared-kernel';

@Controller('miniapp/applications')
export class MiniappApplicationController {
  constructor(
    @Inject(MiniappApplicationApplicationService)
    private readonly applicationService: MiniappApplicationApplicationService,
  ) {}

  @Post('precheck')
  @RequireRoutePermission('miniapp.applications.precheck')
  async precheck(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappApplicationPrecheckRequestDto,
  ): Promise<ApiResponseDto<MiniappApplicationPrecheckResultDto>> {
    return ok(await this.applicationService.precheck({ userId }, body));
  }

  @Get()
  @RequireRoutePermission('miniapp.applications.create')
  list(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Query() query: MiniappRecordDateQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<MiniappApplicationRecordListItemDto>>> {
    return this.applicationService.list({ userId }, query).then(ok);
  }

  @Get(':applicationId')
  @RequireRoutePermission('miniapp.applications.create')
  get(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('applicationId') applicationId: string,
  ): Promise<ApiResponseDto<MiniappApplicationRecordDetailDto>> {
    return this.applicationService.getDetail({ userId }, applicationId).then(ok);
  }

  @Post()
  @RequireRoutePermission('miniapp.applications.create')
  async create(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Body() body: MiniappApplicationCreateRequestDto,
  ): Promise<ApiResponseDto<MiniappApplicationCreateResultDto>> {
    return ok(await this.applicationService.create({ userId }, body));
  }

  @Post(':applicationId/cancel')
  @RequireRoutePermission('miniapp.applications.create')
  async cancel(
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
    @Param('applicationId') applicationId: string,
    @Body() body: MiniappApplicationCancelRequestDto,
  ): Promise<ApiResponseDto<MiniappApplicationRecordDetailDto>> {
    return ok(await this.applicationService.cancel({ userId }, applicationId, body));
  }
}
