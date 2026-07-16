import type { DisabledMemberTierCode } from '@nuanyi/shared-kernel';

export interface AdminDisabledMemberTierDto {
  code: DisabledMemberTierCode;
  name: string;
}

export interface AdminDisabledMemberListItemDto {
  userId: string;
  name: string;
  disabilityType: string;
  disabilityLevel: string | null;
  certificateNumber: string;
  currentTier: AdminDisabledMemberTierDto;
  latestUpdatedAt: string;
}

export interface AdminDisabledMemberChangeLogDto {
  logId: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTier: AdminDisabledMemberTierDto;
  toTier: AdminDisabledMemberTierDto;
}

export interface AdminDisabledMemberListQueryDto {
  keyword?: string;
  page?: string;
  pageSize?: string;
}

export interface UpdateAdminDisabledMemberTierDto {
  tierCode: DisabledMemberTierCode;
}
