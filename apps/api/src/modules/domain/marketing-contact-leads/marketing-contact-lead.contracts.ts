import { DeliveryLeadStatus } from '@nuanyi/shared-kernel';

export const MARKETING_CONTACT_LEAD_REPOSITORY = Symbol(
  'MARKETING_CONTACT_LEAD_REPOSITORY',
);

export type MarketingContactLeadIdentity = 'enterprise' | 'jobseeker';
export type MarketingContactLeadStatus =
  | DeliveryLeadStatus.PendingAssignment
  | DeliveryLeadStatus.PendingFollow
  | DeliveryLeadStatus.Following
  | DeliveryLeadStatus.Completed;

export interface MarketingContactLeadFollowRecord {
  followId: string;
  contactTarget: 'enterprise' | 'jobseeker';
  contactResult: string;
  note?: string;
  nextFollowAt?: string;
  operatorId: string;
  createdAt: string;
}

export interface MarketingContactLeadRecord {
  leadId: string;
  identity: MarketingContactLeadIdentity;
  status: MarketingContactLeadStatus;
  phone: string;
  companyName?: string;
  contactName?: string;
  position?: string;
  jobseekerName?: string;
  selfJobSeeking?: string;
  disabilityType?: string;
  disabilityLevel?: string;
  hasCertificate?: boolean;
  assignedTo?: string;
  assignedStaffId?: string;
  latestRemark?: string;
  completionReason?: string;
  statusStartedAt: string;
  createdAt: string;
  updatedAt: string;
  followRecords: MarketingContactLeadFollowRecord[];
}

export interface MarketingContactLeadListQuery {
  identity?: MarketingContactLeadIdentity;
  status?: MarketingContactLeadStatus;
  keyword?: string;
  createdAtFrom?: string;
  createdAtTo?: string;
  page: number;
  pageSize: number;
}

export interface MarketingContactLeadListResult {
  items: MarketingContactLeadRecord[];
  totalItems: number;
  statusCounts: Record<MarketingContactLeadStatus, number>;
}

export interface MarketingContactLeadRepositoryPort {
  create(lead: MarketingContactLeadRecord): Promise<MarketingContactLeadRecord>;
  list(
    query: MarketingContactLeadListQuery,
  ): Promise<MarketingContactLeadListResult>;
  getById(leadId: string): Promise<MarketingContactLeadRecord | null>;
  update(
    lead: MarketingContactLeadRecord,
    followRecord?: MarketingContactLeadFollowRecord,
  ): Promise<MarketingContactLeadRecord>;
}
