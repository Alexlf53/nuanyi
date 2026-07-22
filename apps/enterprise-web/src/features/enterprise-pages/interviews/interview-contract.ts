import { InterviewStatus, type StatusTone } from '@nuanyi/shared-kernel';

export type InterviewMethod = 'video' | 'onsite' | 'phone';

export interface EnterpriseInterviewSessionContext {
  companyId: string;
  accountId: string;
}

export interface InterviewListQuery {
  keyword?: string;
  status?: InterviewStatus | 'all' | 'pending_confirmation' | 'pending_interview' | 'passed' | 'not_passed' | 'exception';
  method?: InterviewMethod | 'all';
  page?: number;
  pageSize?: number;
}

export interface InterviewListResult {
  items: InterviewRecord[];
  total: number;
  page: number;
  pageSize: number;
  statusCounts: {
    all: number;
    pending_confirmation: number;
    pending_interview: number;
    passed: number;
    not_passed: number;
    exception: number;
  };
}

export interface InterviewRecord {
  interviewId: string;
  candidateName: string;
  jobTitle: string;
  method: InterviewMethod;
  scheduledAt: string;
  locationSummary: string;
  status: InterviewStatus;
  statusSource: string;
  latestActionSummary: string;
  owner: string;
  round: string;
}

export type InterviewActionKey =
  | 'wait_confirmation'
  | 'cancel_invitation'
  | 'mark_pending_interview'
  | 'mark_completed'
  | 'mark_passed'
  | 'mark_not_passed'
  | 'reinvite';

export type ExecutableInterviewActionKey = Exclude<InterviewActionKey, 'wait_confirmation'>;

export interface InterviewActionDescriptor {
  key: InterviewActionKey;
  label: string;
  disabled: boolean;
  disabledReason: string;
  type?: 'default' | 'primary';
  danger?: boolean;
}

export interface InterviewActionFeedback {
  actionKey: ExecutableInterviewActionKey;
  ok: boolean;
  message: string;
  safeMessage?: string;
  actionExecuted: boolean;
  refreshNeeded?: boolean;
  auditEvidence?: unknown;
  auditEvidenceSummary?: string;
  nextInterviewId?: string;
  interviewStatus?: InterviewStatus;
}

export interface InterviewResultFormValues {
  remark?: string;
}

export interface InterviewReinviteFormGapPolicy {
  mode: 'minimal_api_compatible';
  summary: string;
  specPath: string;
}

export interface InterviewStatusPresentation {
  label: string;
  description: string;
  tone: StatusTone;
  tagColor: string;
  badgeStatus: 'success' | 'processing' | 'default' | 'error' | 'warning';
}

export interface InterviewSummaryMetric {
  key: 'today' | 'pending_confirmation' | 'pending_interview' | 'passed' | 'not_passed' | 'exception';
  title: string;
  value: number;
  suffix: string;
}

export interface InterviewTimelineItem {
  key: string;
  fromStatus?: InterviewStatus;
  status: InterviewStatus;
  source: string;
  operator: string;
  content: string;
  occurredAt?: string;
}

export interface InterviewDetail {
  interviewId: string;
  candidateName: string;
  jobTitle: string;
  companyName: string;
  owner: string;
  interviewerName: string;
  interviewerMobile: string;
  method: InterviewMethod;
  scheduledAt: string;
  status: InterviewStatus;
  round: string;
  locationLabel: string;
  contactName: string;
  contactPhone: string;
  remark: string;
  statusDescription: string;
  latestNote: string;
  history: InterviewTimelineItem[];
}

export interface InterviewApiFieldGapPolicy {
  roundLabelFallback: string;
  ownerLabelFallback: string;
  interviewerLabelFallback: string;
  interviewerPhoneFallback: string;
  companyLabelFallback: string;
  locationLabelFallback: string;
  contactLabelFallback: string;
  contactPhoneFallback: string;
  methodFilterSource: 'adapter_post_filter';
}
