import type {
  AdminApplicationLeadListItemDto,
  AdminApplicationLeadStatusCountsDto,
  EnterpriseInterviewMethod,
} from '@nuanyi/shared-kernel';
import type { PageResponseDto } from '../../../../common/dto/pagination.dto';

export type {
  AdminApplicationLeadDetailDto,
  AdminApplicationLeadListItemDto,
  AdminApplicationLeadUnifiedFollowupRequestDto,
  AssignApplicationLeadRequestDto,
  CompleteApplicationLeadRequestDto,
  FollowApplicationLeadRequestDto,
} from '@nuanyi/shared-kernel';

export interface AdminApplicationLeadListResponseDto extends PageResponseDto<AdminApplicationLeadListItemDto> {
  statusCounts: AdminApplicationLeadStatusCountsDto;
}

export interface OverrideApplicationLeadStatusRequestDto {
  targetStatus?: string;
  applicationStatus?: string;
  reason?: string;
  note?: string;
  operatorName?: string;
  contactTarget?: 'candidate' | 'enterprise';
  interviewStatus?: string;
  interviewAt?: string;
  interviewMode?: EnterpriseInterviewMethod;
  interviewLocation?: string;
  interviewInfo?: {
    interviewTime?: string;
    interviewMethod?: EnterpriseInterviewMethod;
    interviewLink?: string;
    interviewLocation?: string;
    contactName?: string;
    contactMobile?: string;
    remark?: string;
  };
}
