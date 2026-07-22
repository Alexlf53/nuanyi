import { Body, Controller, Get, Inject, Param, Post, Query, Req } from '@nestjs/common';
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
import { RequestContext } from '../../../foundation/auth/request-context';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';

@Controller('miniapp/applications')
export class MiniappApplicationController {
  constructor(
    @Inject(MiniappApplicationApplicationService)
    private readonly applicationService: MiniappApplicationApplicationService,
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService,
  ) {}

  @Post('precheck')
  @RequireRoutePermission('miniapp.applications.precheck')
  async precheck(
    @Req() request: { requestContext: RequestContext },
    @Body() body: MiniappApplicationPrecheckRequestDto,
  ): Promise<ApiResponseDto<MiniappApplicationPrecheckResultDto>> {
    return ok(await this.applicationService.precheck({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, body));
  }

  @Get()
  @RequireRoutePermission('miniapp.applications.create')
  list(
    @Req() request: { requestContext: RequestContext },
    @Query() query: MiniappRecordDateQueryDto,
  ): Promise<ApiResponseDto<PageResponseDto<MiniappApplicationRecordListItemDto>>> {
    return this.applicationService.list({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, query).then(ok);
  }

  @Get(':applicationId')
  @RequireRoutePermission('miniapp.applications.create')
  get(
    @Req() request: { requestContext: RequestContext },
    @Param('applicationId') applicationId: string,
  ): Promise<ApiResponseDto<MiniappApplicationRecordDetailDto>> {
    return this.applicationService.getDetail({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, applicationId).then(ok);
  }

  @Post()
  @RequireRoutePermission('miniapp.applications.create')
  async create(
    @Req() request: { requestContext: RequestContext },
    @Body() body: MiniappApplicationCreateRequestDto,
  ): Promise<ApiResponseDto<MiniappApplicationCreateResultDto>> {
    return ok(await this.applicationService.create({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, body));
  }

  @Post(':applicationId/cancel')
  @RequireRoutePermission('miniapp.applications.create')
  async cancel(
    @Req() request: { requestContext: RequestContext },
    @Param('applicationId') applicationId: string,
    @Body() body: MiniappApplicationCancelRequestDto,
  ): Promise<ApiResponseDto<MiniappApplicationRecordDetailDto>> {
    return ok(await this.applicationService.cancel({ userId: this.miniappSessionService.fromRequestContext(request.requestContext).userId }, applicationId, body));
  }
}
