import { Controller, Get, Inject, Req } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { RequestContext } from '../../../foundation/auth/request-context';
import { EnterpriseMemberGradeApplicationService } from './member-grade.application-service';

@Controller('enterprise/member-grade')
export class EnterpriseMemberGradeController {
  constructor(@Inject(EnterpriseMemberGradeApplicationService) private readonly applicationService: EnterpriseMemberGradeApplicationService) {}

  @Get()
  @RequireRoutePermission('enterprise.companyProfile.read')
  async getCurrent(
    @Req() request: { requestContext: RequestContext },
  ): Promise<ApiResponseDto<{ code: string; name: string }>> {
    return ok(await this.applicationService.getCurrent(request.requestContext));
  }
}
