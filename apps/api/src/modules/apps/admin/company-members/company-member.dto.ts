import type { CompanyMemberTierCode, CompanyMemberTierDto } from '@nuanyi/shared-kernel';

export interface AdminCompanyMemberListItemDto {
  companyId: string;
  companyName: string;
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  currentTier: CompanyMemberTierDto;
  latestUpdatedAt: string;
}

export interface AdminCompanyMemberChangeLogDto {
  logId: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTier: CompanyMemberTierDto;
  toTier: CompanyMemberTierDto;
}

export interface AdminCompanyMemberListQueryDto {
  keyword?: string;
  page?: string;
  pageSize?: string;
}

export interface UpdateAdminCompanyMemberTierDto {
  tierCode: CompanyMemberTierCode;
}
