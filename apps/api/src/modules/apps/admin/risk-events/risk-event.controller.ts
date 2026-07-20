import { Body, Controller, Get, Inject, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminRiskEventApplicationService } from './risk-event.application-service';
import {
  CreateAdminRiskEventDto,
  parseCreateAdminRiskEventDto,
} from './risk-event.dto';
import {
  parseRiskEventDispositionDto,
  RiskEventDispositionDto,
} from './risk-rule.dto';

@Controller('admin/risk-events')
export class AdminRiskEventController {
  constructor(
    @Inject(AdminRiskEventApplicationService)
    private readonly service: AdminRiskEventApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.settings.risk.read')
  async list(
    @Req() req: { requestContext: RequestContext },
    @Query() query: { page?: string; pageSize?: string },
  ) {
    return ok(await this.service.list(req.requestContext, query));
  }

  @Get(':riskId')
  @RequireRoutePermission('admin.settings.risk.read')
  async get(
    @Req() req: { requestContext: RequestContext },
    @Param('riskId') riskId: string,
  ) {
    return ok(await this.service.get(req.requestContext, riskId));
  }

  @Post()
  @RequireRoutePermission('admin.settings.risk.write')
  async create(
    @Req() req: { requestContext: RequestContext },
    @Body() body: unknown,
  ) {
    const input: CreateAdminRiskEventDto = parseCreateAdminRiskEventDto(body);

    return ok(await this.service.create(req.requestContext, input));
  }

  @Patch(':riskId/disposition')
  @RequireRoutePermission('admin.settings.risk.disposition')
  async disposition(
    @Req() req: { requestContext: RequestContext },
    @Param('riskId') riskId: string,
    @Body() body: unknown,
  ) {
    const input: RiskEventDispositionDto = parseRiskEventDispositionDto(body);

    return ok(await this.service.disposition(req.requestContext, riskId, input));
  }
}
