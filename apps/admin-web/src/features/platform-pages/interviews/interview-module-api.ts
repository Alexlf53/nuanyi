import { InterviewStatus, interviewStatusMeta } from '@nuanyi/shared-kernel';
import type { AdminActionResultViewModel } from '../shared/admin-rbac-viewmodel-seams';
import { buildAdminRealActionResultViewModel } from '../shared/admin-rbac-viewmodel-seams';
import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';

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
  candidateName: string;
  jobTitle: string;
  companyName: string;
  scheduledAtLabel: string;
  interviewModeLabel: string;
  locationLabel: string;
  contactName: string;
  contactMobile: string;
  status: InterviewStatus;
  statusBadge: AdminStatusBadgeMeta;
  actionViewModel: AdminInterviewActionViewModel;
  auditEvidenceSummary: string | null;
};

export type AdminInterviewDetailViewModel = AdminInterviewRowViewModel & {
  roundLabel: string;
  sourceLabel: string;
  note: string;
  timeline: Array<{
    key: string;
    time: string;
    title: string;
    summary: string;
  }>;
};

export type AdminInterviewListViewModel = {
  rows: AdminInterviewRowViewModel[];
  detailsById: Record<string, AdminInterviewDetailViewModel>;
  readinessMessage: string;
};

const disabledReason = '面试真实动作契约未稳定，暂不可在平台端直接执行';

function buildInterviewActionViewModel(): AdminInterviewActionViewModel {
  return {
    ...buildAdminRealActionResultViewModel({
      actionExecuted: false,
      disabledReason,
      refreshNeeded: false,
      safeMessage: null,
      auditEvidenceSummary: null,
    }),
    canCancel: false,
    canReschedule: false,
    canMarkArrived: false,
    canComplete: false,
    canRecordResult: false,
    canReinvite: false,
  };
}

function getInterviewStatusBadge(status: InterviewStatus): AdminStatusBadgeMeta {
  const meta = interviewStatusMeta[status];

  return {
    label: meta.label,
    tone: meta.tone,
    description: meta.description,
  };
}

const devFixtureRows: AdminInterviewDetailViewModel[] = [
  {
    key: 'interview-dev-1',
    interviewId: 'interview-dev-1',
    candidateName: '张小雨',
    jobTitle: '前端运营助理',
    companyName: '云舟科技',
    scheduledAtLabel: '待 API 返回面试时间',
    interviewModeLabel: '待 API 返回面试方式',
    locationLabel: '待 API 返回地点或会议链接',
    contactName: '待 API 返回联系人',
    contactMobile: '待 API 返回联系电话',
    status: InterviewStatus.PendingConfirmation,
    statusBadge: getInterviewStatusBadge(InterviewStatus.PendingConfirmation),
    actionViewModel: buildInterviewActionViewModel(),
    auditEvidenceSummary: null,
    roundLabel: '第 1 轮',
    sourceLabel: '平台面试模块 readiness fixture',
    note: '真实面试列表/详情 API 未稳定，本页只保留字段口径和安全动作消费位。',
    timeline: [
      {
        key: 'interview-dev-1-t1',
        time: '待 API 返回',
        title: '面试邀约待确认',
        summary: '后续由 API/foundation audit-log 返回安全摘要后展示。',
      },
    ],
  },
];

export async function listAdminInterviews(): Promise<AdminInterviewListViewModel> {
  const detailsById = Object.fromEntries(devFixtureRows.map((row) => [row.interviewId, row]));

  return {
    rows: devFixtureRows.map((row) => ({
      key: row.key,
      interviewId: row.interviewId,
      candidateName: row.candidateName,
      jobTitle: row.jobTitle,
      companyName: row.companyName,
      scheduledAtLabel: row.scheduledAtLabel,
      interviewModeLabel: row.interviewModeLabel,
      locationLabel: row.locationLabel,
      contactName: row.contactName,
      contactMobile: row.contactMobile,
      status: row.status,
      statusBadge: row.statusBadge,
      actionViewModel: row.actionViewModel,
      auditEvidenceSummary: row.auditEvidenceSummary,
    })),
    detailsById,
    readinessMessage: '面试真实 API 字段未稳定，当前仅提供平台端页面壳、adapter seam 和安全动作消费位。',
  };
}
