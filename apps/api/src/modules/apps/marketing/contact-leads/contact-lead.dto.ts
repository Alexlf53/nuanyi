export interface CreateMarketingContactLeadRequestDto {
  identity: 'enterprise' | 'jobseeker';
  companyName?: string;
  contactName?: string;
  position?: string;
  phone?: string;
  jobseekerName?: string;
  jobseekerPhone?: string;
  selfJobSeeking?: string;
  disabilityType?: string;
  disabilityLevel?: string;
  hasCertificate?: boolean;
}

export interface CreateMarketingContactLeadResponseDto {
  leadId: string;
  leadType: 'enterprise' | 'jobseeker';
}
