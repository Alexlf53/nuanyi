import { Injectable } from '@nestjs/common';
import {
  companyMemberTierOptions,
  disabledMemberTierOptions,
  type MemberTierOptionsResponseDto,
} from '@nuanyi/shared-kernel';

@Injectable()
export class AdminMemberTierApplicationService {
  list(): MemberTierOptionsResponseDto {
    return {
      companyMemberTiers: [...companyMemberTierOptions],
      disabledMemberTiers: [...disabledMemberTierOptions],
    };
  }
}
