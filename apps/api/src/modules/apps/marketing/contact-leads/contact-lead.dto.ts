import type {
  CreateMarketingContactLeadResponseDto,
  MarketingContactLeadIdentityDto,
} from '@nuanyi/shared-kernel';

export interface CreateMarketingContactLeadRequestDto {
  identity: MarketingContactLeadIdentityDto;
  companyName?: string;
  contactName?: string;
  position?: string;
  phone?: string;
  jobseekerName?: string;
  jobseekerPhone?: string;
  selfJobSeeking?: string;
  disabilityType?: string;
  disabilityLevel?: string;
  hasCertificate?: boolean | string;
}

export type { CreateMarketingContactLeadResponseDto };
