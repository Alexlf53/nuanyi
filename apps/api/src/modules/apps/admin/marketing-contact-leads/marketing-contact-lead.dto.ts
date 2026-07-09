import type { DeliveryLeadStatus } from '@nuanyi/shared-kernel';

export interface AdminMarketingContactLeadListItemDto {
  leadId: string;
  identity: 'enterprise' | 'jobseeker';
  status: DeliveryLeadStatus;
  phone: string;
  companyName?: string;
  contactName?: string;
  position?: string;
  jobseekerName?: string;
  createdAt: string;
  latestUpdatedAt: string;
}

export interface AdminMarketingContactLeadDetailDto extends AdminMarketingContactLeadListItemDto {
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
}

export interface AssignMarketingContactLeadRequestDto {
  assignedTo?: string;
}

export interface FollowMarketingContactLeadRequestDto {
  contactTarget?: 'enterprise' | 'jobseeker';
  note?: string;
  nextFollowAt?: string;
}

export interface CompleteMarketingContactLeadRequestDto {
  completionReason?: string;
}
