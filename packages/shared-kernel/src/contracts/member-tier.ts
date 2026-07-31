export type CompanyMemberTierCode = 'normal' | 'gold' | 'diamond' | 'super';

export type DisabledMemberTierCode = 'normal' | 'vip' | 'svip';

export interface MemberTierOptionDto<TCode extends string = string> {
  code: TCode;
  name: string;
  sortOrder: number;
  enabled: boolean;
}

export interface CompanyMemberTierDto {
  code: CompanyMemberTierCode;
  name: string;
}

export interface MemberTierOptionsResponseDto {
  companyMemberTiers: MemberTierOptionDto<CompanyMemberTierCode>[];
  disabledMemberTiers: MemberTierOptionDto<DisabledMemberTierCode>[];
}

export const companyMemberTierOptions = [
  { code: 'normal', name: '普通会员', sortOrder: 1, enabled: true },
  { code: 'gold', name: '黄金会员', sortOrder: 2, enabled: true },
  { code: 'diamond', name: '钻石会员', sortOrder: 3, enabled: true },
  { code: 'super', name: '超级会员', sortOrder: 4, enabled: true },
] as const satisfies readonly MemberTierOptionDto<CompanyMemberTierCode>[];

export const disabledMemberTierOptions = [
  { code: 'normal', name: '普通', sortOrder: 1, enabled: true },
  { code: 'vip', name: 'vip', sortOrder: 2, enabled: true },
  { code: 'svip', name: 'svip', sortOrder: 3, enabled: true },
] as const satisfies readonly MemberTierOptionDto<DisabledMemberTierCode>[];
