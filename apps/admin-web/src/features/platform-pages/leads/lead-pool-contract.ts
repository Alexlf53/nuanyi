import type {
  AdminApplicationLeadDetailDto,
  AdminApplicationLeadListItemDto,
  ApplicationLeadSource,
  ApplicationStatus,
  InterviewStatus,
  LeadFollowRecordDto,
} from '@nuanyi/shared-kernel';

export type LeadPoolStatus = 'pending_assignment' | 'pending_follow' | 'following' | 'completed';

export type DeliveryStatus = ApplicationStatus;

export type LeadPoolInterviewStatus = InterviewStatus;

export type LeadPoolSource = ApplicationLeadSource;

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
  latestInterview?: {
    interviewId?: string;
    status?: string;
    interviewTime?: string;
    interviewMethod?: string;
    interviewAddress?: string;
    contactName?: string;
    contactMobile?: string;
    remark?: string;
  };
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
    operator?: string;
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
  statusCounts: LeadPoolStatusCounts;
};

export type LeadPoolUnifiedFollowupPayload = {
  applicationId: string;
  contactTarget: 'candidate' | 'enterprise';
  note?: string;
  applicationStatus?: DeliveryStatus;
  interviewInfo?: {
    interviewTime?: string;
    interviewMethod?: string;
    interviewAddress?: string;
    contactName?: string;
    contactMobile?: string;
  };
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

export type LeadPoolApiAdapter = {
  list(query?: LeadPoolListQuery): Promise<LeadPoolListResult>;
  detail(leadId: string): Promise<LeadPoolDetail>;
  unifiedFollowup(payload: LeadPoolUnifiedFollowupPayload): Promise<LeadPoolDetail>;
  complete(payload: LeadPoolCompletePayload): Promise<LeadPoolDetail>;
  assign(payload: LeadPoolAssignPayload): Promise<LeadPoolDetail>;
};

export type ApplicationLeadDto = AdminApplicationLeadListItemDto &
  Partial<Pick<AdminApplicationLeadDetailDto, 'resumeSummary' | 'followRecords' | 'followUpRecords' | 'latestInterview'>>;
