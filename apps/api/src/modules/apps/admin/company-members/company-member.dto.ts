import type { CompanyMemberTierCode } from '@nuanyi/shared-kernel';

export interface AdminCompanyMemberTierDto {
  code: CompanyMemberTierCode;
  name: string;
}

export interface AdminCompanyMemberListItemDto {
  companyId: string;
  companyName: string;
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  currentTier: AdminCompanyMemberTierDto;
  latestUpdatedAt: string;
}

export interface AdminCompanyMemberChangeLogDto {
  logId: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTier: AdminCompanyMemberTierDto;
  toTier: AdminCompanyMemberTierDto;
}

export interface AdminCompanyMemberListQueryDto {
  keyword?: string;
  page?: string;
  pageSize?: string;
}

export interface UpdateAdminCompanyMemberTierDto {
  tierCode: CompanyMemberTierCode;
}
