import type { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';

export type LeadPoolStatus = 'pending_assignment' | 'pending_follow' | 'following' | 'completed';

export type DeliveryStatus = ApplicationStatus;

export type LeadPoolInterviewStatus = InterviewStatus;

export type LeadPoolSource =
  | 'candidate_apply'
  | 'enterprise_invite'
  | 'miniapp_delivery'
  | 'platform_record'
  | 'operation_recommend';

export type LeadPoolCompletionReason = 'candidate_not_interested' | 'company_not_match' | 'position_closed' | 'other';

export type LeadPoolSlaStatus = 'all' | 'overdue';

export type LeadPoolRow = {
  key: string;
  leadId: string;
  applicationId: string;
  candidateName: string;
  maskedMobile: string;
  jobTitle: string;
  companyName: string;
  city: string;
  leadStatus: LeadPoolStatus;
  applicationStatus: DeliveryStatus;
  interviewStatus?: LeadPoolInterviewStatus;
  source: LeadPoolSource;
  appliedAt: string;
  updatedAt: string;
  statusEnteredAt: string;
  statusDurationHours: number;
  statusDurationLabel: string;
  isResumeSlaOverdue: boolean;
  currentStaff: string;
  completionReason?: string;
};

export type LeadPoolDetail = LeadPoolRow & {
  resumeSummary: {
    education: string;
    experience: string;
    expectedCity: string;
    expectedRole: string;
    accessibilityNeeds: string[];
    completeness: string;
    attachmentResume: string;
  };
  deliveryRecord: Array<{
    time: string;
    status: string;
    source: string;
    remark: string;
  }>;
  jobInfo: {
    salary: string;
    address: string;
    accessibilityTags: string[];
  };
  followRecords: Array<{
    time: string;
    operator: string;
    target: string;
    result: string;
    remark: string;
  }>;
  operationLogs: Array<{
    time: string;
    operator: string;
    action: string;
    remark: string;
  }>;
};

export type LeadPoolListQuery = {
  keyword?: string;
  companyName?: string;
  jobTitle?: string;
  leadStatus?: LeadPoolStatus | 'all';
  city?: string;
  dateRange?: [string, string] | null;
  slaStatus?: LeadPoolSlaStatus;
  page?: number;
  pageSize?: number;
};

export type LeadPoolPagination = {
  page: number;
  pageSize: number;
  total: number;
  totalItems: number;
  totalPages: number;
  hasMore: boolean;
};

export type LeadPoolStatusCounts = {
  all: number;
  pending_assignment: number;
  pending_follow: number;
  following: number;
  completed: number;
};

export type LeadPoolListResult = {
  rows: LeadPoolRow[];
  pagination: LeadPoolPagination;
  statusCounts?: LeadPoolStatusCounts;
};

export type LeadPoolFollowupPayload = {
  leadId: string;
  note: string;
  contactTarget?: 'candidate' | 'enterprise';
  nextFollowAt?: string;
};

export type LeadPoolCompletePayload = {
  leadId: string;
  reason: LeadPoolCompletionReason;
  note?: string;
};

export type LeadPoolAssignPayload = {
  leadId: string;
  assignedTo: string;
};

export type LeadPoolOverrideStatusPayload = {
  leadId: string;
  applicationStatus: DeliveryStatus;
  contactTarget: 'candidate' | 'enterprise';
  note: string;
  interviewStatus?: LeadPoolInterviewStatus;
  interviewAt?: string;
  interviewMode?: string;
  interviewLocation?: string;
};

export type LeadPoolApiAdapter = {
  list(query?: LeadPoolListQuery): Promise<LeadPoolListResult>;
  detail(leadId: string): Promise<LeadPoolDetail>;
  followup(payload: LeadPoolFollowupPayload): Promise<LeadPoolDetail>;
  complete(payload: LeadPoolCompletePayload): Promise<LeadPoolDetail>;
  assign(payload: LeadPoolAssignPayload): Promise<LeadPoolDetail>;
  overrideStatus(payload: LeadPoolOverrideStatusPayload): Promise<LeadPoolDetail>;
};

export type ApplicationLeadDto = {
  leadId: string;
  applicationId: string;
  userId?: string;
  companyId?: string;
  jobId?: string;
  candidateName?: string;
  candidate?: {
    name?: string;
    mobile?: string;
    maskedMobile?: string;
    mobileMasked?: string;
    education?: string;
    experience?: string;
    expectedCity?: string;
    expectedRole?: string;
    accessibilityNeeds?: string[];
    resumeCompleteness?: number | string;
  };
  mobile?: string;
  maskedMobile?: string;
  mobileMasked?: string;
  phone?: string;
  idCardNumber?: string;
  disabilityCertificateNumber?: string;
  privateAttachmentUrl?: string;
  attachmentResumeUrl?: string;
  jobTitle?: string;
  job?: {
    title?: string;
    salary?: string;
    address?: string;
    accessibilityTags?: string[];
  };
  companyName?: string;
  company?: {
    name?: string;
    companyName?: string;
  };
  city?: string;
  leadStatus?: string;
  deliveryStatus?: string;
  applicationStatus?: string;
  interviewStatus?: string;
  source?: string;
  appliedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  latestUpdatedAt?: string;
  statusEnteredAt?: string;
  statusStartedAt?: string;
  statusDurationHours?: number;
  statusDurationDays?: number;
  statusDurationLabel?: string;
  currentStaff?: string;
  assignedTo?: string;
  assignedStaffName?: string;
  completionReason?: string;
  resumeSummary?: Partial<LeadPoolDetail['resumeSummary']>;
  deliveryRecord?: LeadPoolDetail['deliveryRecord'];
  deliveryRecords?: LeadPoolDetail['deliveryRecord'];
  followRecords?: ApplicationLeadFollowRecordDto[];
  followUpRecords?: ApplicationLeadFollowRecordDto[];
  operationLogs?: LeadPoolDetail['operationLogs'];
};

export type ApplicationLeadFollowRecordDto = {
  followId?: string;
  time?: string;
  createdAt?: string;
  operator?: string;
  operatorId?: string;
  target?: string;
  contactTarget?: 'candidate' | 'enterprise';
  result?: string;
  contactResult?: string;
  remark?: string;
  note?: string;
  demandTags?: string[];
  nextFollowAt?: string;
};
