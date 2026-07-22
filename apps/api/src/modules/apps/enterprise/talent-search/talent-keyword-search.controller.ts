import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseTalentKeywordSearchQueryDto, EnterpriseTalentKeywordSearchResponseDto } from '@nuanyi/shared-kernel';
import { RequireRoutePermission } from '../../../foundation/auth/route-permission.decorator';
import { TalentKeywordSearchApplicationService } from './talent-keyword-search.application-service';

@Controller('enterprise/talent-search')
export class TalentKeywordSearchController {
  constructor(@Inject(TalentKeywordSearchApplicationService) private readonly service: TalentKeywordSearchApplicationService) {}
  @Get('keyword')
  @RequireRoutePermission('enterprise.resumes.list')
  async search(@Query() query: EnterpriseTalentKeywordSearchQueryDto): Promise<ApiResponseDto<EnterpriseTalentKeywordSearchResponseDto>> { return ok(await this.service.search(query)); }
}
