import { Body, Controller, Delete, Get, Inject, Param, Post, Put, Req } from '@nestjs/common';
import type {
  EnterpriseJobAddressDto,
  EnterpriseJobAddressListDto,
  SaveEnterpriseJobAddressRequestDto,
} from '@nuanyi/shared-kernel';

import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseJobAddressBookApplicationService } from './job-address-book.application-service';

@Controller('enterprise/job-addresses')
export class EnterpriseJobAddressBookController {
  constructor(
    @Inject(EnterpriseJobAddressBookApplicationService)
    private readonly applicationService: EnterpriseJobAddressBookApplicationService,
  ) {}

  @Get()
  @RequireRoutePermission('enterprise.jobs.list')
  async list(@Req() request: { requestContext: RequestContext }): Promise<ApiResponseDto<EnterpriseJobAddressListDto>> {
    return ok(await this.applicationService.list(request.requestContext));
  }

  @Post()
  @RequireRoutePermission('enterprise.jobs.saveDraft')
  async create(
    @Req() request: { requestContext: RequestContext },
    @Body() body: SaveEnterpriseJobAddressRequestDto,
  ): Promise<ApiResponseDto<EnterpriseJobAddressDto>> {
    return ok(await this.applicationService.create(request.requestContext, body));
  }

  @Put(':addressId')
  @RequireRoutePermission('enterprise.jobs.saveDraft')
  async update(
    @Param('addressId') addressId: string,
    @Req() request: { requestContext: RequestContext },
    @Body() body: SaveEnterpriseJobAddressRequestDto,
  ): Promise<ApiResponseDto<EnterpriseJobAddressDto>> {
    return ok(await this.applicationService.update(addressId, request.requestContext, body));
  }

  @Delete(':addressId')
  @RequireRoutePermission('enterprise.jobs.saveDraft')
  async delete(
    @Param('addressId') addressId: string,
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<{ deleted: true }>> {
    return ok(await this.applicationService.delete(addressId, request.requestContext));
  }
}
