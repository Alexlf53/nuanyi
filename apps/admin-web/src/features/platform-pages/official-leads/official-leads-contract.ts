export type OfficialLeadStatus = 'pending_assignment' | 'pending_follow' | 'following' | 'completed';

export type OfficialLeadKind = 'company_onboarding' | 'disability_registration';

export type OfficialLeadSource = 'official_website_contact';

export type OfficialLeadCompletionReason =
  | 'information_verified'
  | 'duplicate_submission'
  | 'not_reachable'
  | 'other';

export type OfficialLeadFollowTarget = 'contact';

export type OfficialLeadBase = {
  key: string;
  leadId: string;
  kind: OfficialLeadKind;
  contactName: string;
  maskedMobile: string;
  roleTitle: string;
  source: OfficialLeadSource;
  submittedAt: string;
  updatedAt: string;
  leadStatus: OfficialLeadStatus;
  currentStaff: string;
  latestRemark: string;
  completionReason?: OfficialLeadCompletionReason;
};

export type CompanyOnboardingOfficialLeadRow = OfficialLeadBase & {
  companyName: string;
};

export type DisabilityRegistrationOfficialLeadRow = OfficialLeadBase & {
  isSelfRegistered: string;
  disabilityCategory: string;
  disabilityLevel: string;
  hasDisabilityCertificate: string;
};

export type CompanyOnboardingOfficialLeadDetail = CompanyOnboardingOfficialLeadRow & {
  contactMobile: string;
  timeline: Array<{
    key: string;
    time: string;
    title: string;
    remark: string;
  }>;
};

export type DisabilityRegistrationOfficialLeadDetail = DisabilityRegistrationOfficialLeadRow & {
  contactMobile: string;
  timeline: Array<{
    key: string;
    time: string;
    title: string;
    remark: string;
  }>;
};

export type OfficialLeadListQuery = {
  keyword?: string;
  leadStatus?: OfficialLeadStatus | 'all';
  dateRange?: [string, string] | null;
  page: number;
  pageSize: number;
};

export type OfficialLeadListResult<TListRow> = {
  rows: TListRow[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  statusCounts: Record<OfficialLeadStatus, number>;
};

export type OfficialLeadAssignPayload = {
  leadId: string;
  assignedTo: string;
};

export type OfficialLeadFollowupPayload = {
  leadId: string;
  note: string;
  contactTarget: 'enterprise' | 'jobseeker';
  nextFollowAt?: string;
};

export type OfficialLeadCompletePayload = {
  leadId: string;
  reason: OfficialLeadCompletionReason;
};

export type OfficialLeadApi<TListRow, TDetail extends TListRow> = {
  list(query: OfficialLeadListQuery): Promise<OfficialLeadListResult<TListRow>>;
  detail(leadId: string): Promise<TDetail>;
  assign(payload: OfficialLeadAssignPayload): Promise<TDetail>;
  followup(payload: OfficialLeadFollowupPayload): Promise<TDetail>;
  complete(payload: OfficialLeadCompletePayload): Promise<TDetail>;
};

export type AdminMarketingContactLeadListItemDto = {
  leadId: string;
  identity: 'enterprise' | 'jobseeker';
  status: OfficialLeadStatus;
  phone: string;
  companyName?: string;
  contactName?: string;
  position?: string;
  jobseekerName?: string;
  createdAt: string;
  latestUpdatedAt: string;
};

export type AdminMarketingContactLeadDetailDto = AdminMarketingContactLeadListItemDto & {
  selfJobSeeking?: string;
  disabilityType?: string;
  disabilityLevel?: string;
  hasCertificate?: boolean;
  assignedTo?: string;
  assignedStaffId?: string;
  latestRemark?: string;
  completionReason?: string;
  followRecords: Array<{
    followId: string;
    contactTarget: 'enterprise' | 'jobseeker';
    contactResult: string;
    note?: string;
    nextFollowAt?: string;
    operatorId: string;
    createdAt: string;
  }>;
};
