import { InterviewStatus } from '@nuanyi/shared-kernel';
import type { AdminActionResultViewModel } from '../shared/admin-rbac-viewmodel-seams';
import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';

export type AdminInterviewDisplayTab = 'pending_confirmation' | 'pending_interview' | 'passed' | 'not_passed' | 'exception';

export type AdminInterviewActionKey =
  | 'cancel'
  | 'reschedule'
  | 'markArrived'
  | 'complete'
  | 'recordResult'
  | 'reinvite';

export type AdminInterviewActionViewModel = AdminActionResultViewModel & {
  canCancel: boolean;
  canReschedule: boolean;
  canMarkArrived: boolean;
  canComplete: boolean;
  canRecordResult: boolean;
  canReinvite: boolean;
};

export type AdminInterviewRowViewModel = {
  key: string;
  interviewId: string;
  deliveryId: string;
  candidateName: string;
  candidateSummary: string;
  jobTitle: string;
  companyName: string;
  cityLabel: string;
  handlerName: string;
  sourceLabel: string;
  scheduledAtLabel: string;
  interviewModeLabel: string;
  locationLabel: string;
  contactName: string;
  contactMobile: string;
  status: InterviewStatus;
  displayStatus: AdminInterviewDisplayTab;
  statusBadge: AdminStatusBadgeMeta;
  actionViewModel: AdminInterviewActionViewModel;
  auditEvidenceSummary: string | null;
};

export type AdminInterviewDetailViewModel = AdminInterviewRowViewModel & {
  roundLabel: string;
  note: string;
  followRecords: Array<{
    key: string;
    time: string;
    operator: string;
    note: string;
  }>;
  deliverySummary: {
    applicationStatusLabel: string;
    leadStatusLabel: string;
    submittedAtLabel: string;
  };
  candidateMaterialSummary: {
    resumeSnapshotLabel: string;
    attachmentResumeLabel: string;
    disabilityCertificationLabel: string;
  };
  accessibilitySummary: {
    needs: string[];
    supportNote: string;
  };
  timeline: Array<{
    key: string;
    time: string;
    title: string;
    summary: string;
  }>;
};

export type AdminInterviewListViewModel = {
  rows: AdminInterviewRowViewModel[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  detailsById: Record<string, AdminInterviewDetailViewModel>;
  filterOptions: {
    statuses: Array<{ value: InterviewStatus | 'all'; label: string }>;
    companies: Array<{ value: string; label: string }>;
    jobs: Array<{ value: string; label: string }>;
    cities: Array<{ value: string; label: string }>;
    handlers: Array<{ value: string; label: string }>;
    sources: Array<{ value: string; label: string }>;
  };
  readinessMessage: string;
};

export type AdminInterviewListQuery = {
  keyword?: string;
  status?: InterviewStatus | 'all';
  page: number;
  pageSize: number;
};

export type AdminInterviewRecordResultPayload = {
  interviewId: string;
  result: InterviewStatus.Passed | InterviewStatus.NotPassed;
  note: string;
};

export type AdminInterviewFollowupPayload = {
  interviewId: string;
  note: string;
};

export type AdminInterviewSetStatusPayload = {
  interviewId: string;
  status:
    | InterviewStatus.PendingInterview
    | InterviewStatus.Passed
    | InterviewStatus.NotPassed
    | InterviewStatus.Rejected
    | InterviewStatus.Cancelled
    | InterviewStatus.Expired;
  remark?: string;
};
