import { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';

export type DeliveryStatus = ApplicationStatus;

export type DeliveryActionType = 'mark_viewed' | 'mark_not_suitable' | 'cancel' | 'invite_interview';

export type DeliveryInterviewMethod = 'online' | 'onsite' | 'phone';

export interface DeliveryActionState {
  enabled: boolean;
  reason?: string;
}

export interface DeliveryRecordInterviewState {
  label: string;
  source: 'application' | 'interview';
}

export interface DeliveryInterviewResultSummary {
  status: InterviewStatus.Passed | InterviewStatus.NotPassed;
  concludedAt: string;
  remark?: string;
}

export interface DeliveryInterviewInviteFormValues {
  interviewTime: string;
  interviewMethod: DeliveryInterviewMethod;
  interviewLink?: string;
  interviewLocation?: string;
  contactName?: string;
  contactMobile?: string;
  remark?: string;
}

export interface EnterpriseDeliverySessionContext {
  companyId: string;
  accountId: string;
}

export interface DeliveryListQuery {
  keyword?: string;
  jobTitle?: string;
  candidateName?: string;
  status?: VisibleDeliveryStatus | 'all';
  resumeExperience?: string | 'all';
  resumeEducation?: string | 'all';
  page?: number;
  pageSize?: number;
}

export interface DeliveryRecord {
  deliveryId: string;
  jobId: string;
  candidateId: string;
  candidateName: string;
  maskedMobile: string;
  city: string;
  resumeEducation: string;
  resumeExperience: string;
  expectedPosition: string;
  expectedCity: string;
  jobTitle: string;
  status: DeliveryStatus;
  interviewStatus?: InterviewStatus;
  interviewState?: DeliveryRecordInterviewState;
  availableActions: Record<DeliveryActionType, DeliveryActionState>;
  statusSource: string;
  submittedAt: string;
  updatedAt: string;
  interviewResultSummary?: DeliveryInterviewResultSummary;
  statusHistorySummary: Array<{
    historyId: string;
    fromStatus: string;
    toStatus: string;
    sourceType: 'enterprise' | 'platform' | 'system';
    source: string;
    operator?: string;
    remark: string;
    createdAt: string;
  }>;
}

export type DeliveryDetailRecord = DeliveryRecord;

export interface DeliveryListResult {
  items: DeliveryRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DeliveryActionFeedback {
  actionType: DeliveryActionType;
  ok: boolean;
  message: string;
  safeMessage?: string;
  actionExecuted: boolean;
  refreshNeeded?: boolean;
  auditEvidence?: unknown;
  auditEvidenceSummary?: string;
  detail?: DeliveryDetailRecord;
}

export type VisibleDeliveryStatus =
  | ApplicationStatus.Submitted
  | ApplicationStatus.Viewed
  | ApplicationStatus.NotSuitable
  | ApplicationStatus.Cancelled
  | ApplicationStatus.InterviewInvited;
