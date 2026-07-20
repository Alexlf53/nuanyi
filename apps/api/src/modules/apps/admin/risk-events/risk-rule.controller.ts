import { Body, Controller, Get, Inject, Param, Patch, Post, Put, Req } from '@nestjs/common';

import { ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminRiskRuleApplicationService } from './risk-rule.application-service';
import {
  CreateAdminRiskRuleDto,
  parseCreateAdminRiskRuleDto,
  parseRiskRuleEnabledDto,
  parseUpdateAdminRiskRuleDto,
  UpdateAdminRiskRuleDto,
} from './risk-rule.dto';

@Controller('admin/risk-rules')
export class AdminRiskRuleController {
  constructor(
    @Inject(AdminRiskRuleApplicationService)
    private readonly service: AdminRiskRuleApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('admin.settings.risk.rules.list')
  async list(@Req() req: { requestContext: RequestContext }) {
    return ok(await this.service.list(req.requestContext));
  }

  @Post()
  @RequireRoutePermission('admin.settings.risk.rules.create')
  async create(
    @Req() req: { requestContext: RequestContext },
    @Body() body: unknown,
  ) {
    const input: CreateAdminRiskRuleDto = parseCreateAdminRiskRuleDto(body);
    return ok(await this.service.create(req.requestContext, input));
  }

  @Put(':riskRuleId')
  @RequireRoutePermission('admin.settings.risk.rules.update')
  async update(
    @Req() req: { requestContext: RequestContext },
    @Param('riskRuleId') riskRuleId: string,
    @Body() body: unknown,
  ) {
    const input: UpdateAdminRiskRuleDto = parseUpdateAdminRiskRuleDto(body);
    return ok(await this.service.update(req.requestContext, riskRuleId, input));
  }

  @Patch(':riskRuleId/enabled')
  @RequireRoutePermission('admin.settings.risk.rules.toggle')
  async setEnabled(
    @Req() req: { requestContext: RequestContext },
    @Param('riskRuleId') riskRuleId: string,
    @Body() body: unknown,
  ) {
    return ok(await this.service.setEnabled(
      req.requestContext,
      riskRuleId,
      parseRiskRuleEnabledDto(body),
    ));
  }
}
