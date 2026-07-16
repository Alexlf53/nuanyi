import { Controller, Get, Inject } from '@nestjs/common';
import { ApiResponseDto, ok } from '../../../../common/dto/api-response.dto';
import { MemberTierOptionsResponseDto } from '@nuanyi/shared-kernel';
import { AdminMemberTierApplicationService } from './member-tier.application-service';

@Controller('admin/member-tiers')
export class AdminMemberTierController {
  constructor(
    @Inject(AdminMemberTierApplicationService)
    private readonly applicationService: AdminMemberTierApplicationService,
  ) {}

  @Get()
  list(): ApiResponseDto<MemberTierOptionsResponseDto> {
    return ok(this.applicationService.list());
  }
}
