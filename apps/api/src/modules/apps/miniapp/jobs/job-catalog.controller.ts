import { Controller, Get, Inject, Query, Req } from '@nestjs/common';
import {
  ok,
  type ApiResponseDto,
} from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseJobCatalogApplicationService } from '../../enterprise/job-catalog/job-catalog.application-service';
import type { JobCatalogTreeDto } from '@nuanyi/shared-kernel';

@Controller('miniapp/job-catalog')
export class MiniappJobCatalogController {
  constructor(
    @Inject(EnterpriseJobCatalogApplicationService)
    private readonly catalog: EnterpriseJobCatalogApplicationService,
    @Inject(MiniappSessionService)
    private readonly sessions: MiniappSessionService,
  ) {}

  @Get('tree')
  @RequireRoutePermission('miniapp.jobExpectations.list')
  async tree(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<JobCatalogTreeDto>> {
    this.sessions.fromRequestContext(request.requestContext);
    return ok(await this.catalog.tree());
  }

  @Get('leaves')
  @RequireRoutePermission('miniapp.jobExpectations.list')
  async leaves(
    @Req() request: { requestContext: RequestContext },
    @Query()
    query: {
      keyword?: string;
      level1Name?: string;
      level2Name?: string;
      page?: string;
      pageSize?: string;
    },
  ) {
    this.sessions.fromRequestContext(request.requestContext);
    return ok(await this.catalog.search(query));
  }
}
