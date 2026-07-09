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
  statusBadge: AdminStatusBadgeMeta;
  actionViewModel: AdminInterviewActionViewModel;
  auditEvidenceSummary: string | null;
};

export type AdminInterviewDetailViewModel = AdminInterviewRowViewModel & {
  roundLabel: string;
  note: string;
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
  detailsById: Record<string, AdminInterviewDetailViewModel>;
  filterOptions: {
    statuses: Array<{ value: string; label: string }>;
    companies: Array<{ value: string; label: string }>;
    jobs: Array<{ value: string; label: string }>;
    cities: Array<{ value: string; label: string }>;
    handlers: Array<{ value: string; label: string }>;
    sources: Array<{ value: string; label: string }>;
  };
  groupSummary: Array<{
    key: string;
    label: string;
    count: number;
    description: string;
  }>;
  readinessMessage: string;
};

export type AdminInterviewRecordResultPayload = {
  interviewId: string;
  result: InterviewStatus.Passed | InterviewStatus.NotPassed;
  note: string;
};

const INTERVIEW_READINESS_MESSAGE = '面试真实 API 字段未稳定，当前先提供平台端 mock/adapter 双态主链路。';
const INTERVIEW_ACTION_DISABLED_REASON = '当前动作仅在本地 adapter 双态下可用，待真实 API action result 接入。';
const INTERVIEW_API_PENDING_PREFIX = '待 API 返回';
const INTERVIEW_FIXTURE_SOURCE_LABEL = '平台代录 readiness fixture';

function buildPendingApiLabel(label: string): string {
  return `${INTERVIEW_API_PENDING_PREFIX}${label}`;
}

function buildInterviewActionViewModel(status: InterviewStatus): AdminInterviewActionViewModel {
  const canRecordResult = status === InterviewStatus.Completed;
  const canComplete = status === InterviewStatus.PendingInterview || status === InterviewStatus.Accepted;
  return {
    ...buildAdminRealActionResultViewModel({
      actionExecuted: false,
      disabledReason: canRecordResult || canComplete ? null : INTERVIEW_ACTION_DISABLED_REASON,
      refreshNeeded: false,
      safeMessage: null,
      auditEvidenceSummary: null,
    }),
    canCancel: false,
    canReschedule: false,
    canMarkArrived: false,
    canComplete,
    canRecordResult,
    canReinvite: false,
  };
}

function toInterviewRowViewModel(detail: AdminInterviewDetailViewModel): AdminInterviewRowViewModel {
  return {
    key: detail.key,
    interviewId: detail.interviewId,
    deliveryId: detail.deliveryId,
    candidateName: detail.candidateName,
    candidateSummary: detail.candidateSummary,
    jobTitle: detail.jobTitle,
    companyName: detail.companyName,
    cityLabel: detail.cityLabel,
    handlerName: detail.handlerName,
    sourceLabel: detail.sourceLabel,
    scheduledAtLabel: detail.scheduledAtLabel,
    interviewModeLabel: detail.interviewModeLabel,
    locationLabel: detail.locationLabel,
    contactName: detail.contactName,
    contactMobile: detail.contactMobile,
    status: detail.status,
    statusBadge: detail.statusBadge,
    actionViewModel: detail.actionViewModel,
    auditEvidenceSummary: detail.auditEvidenceSummary,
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
    deliveryId: 'delivery-dev-1',
    candidateName: '张小雨',
    candidateSummary: '简历快照、联系方式与敏感材料等待 API 安全字段',
    jobTitle: '前端运营助理',
    companyName: '云舟科技',
    cityLabel: '杭州',
    handlerName: `运营客服${INTERVIEW_API_PENDING_PREFIX}`,
    sourceLabel: INTERVIEW_FIXTURE_SOURCE_LABEL,
    scheduledAtLabel: buildPendingApiLabel('面试时间'),
    interviewModeLabel: buildPendingApiLabel('面试方式'),
    locationLabel: buildPendingApiLabel('地点或会议链接'),
    contactName: buildPendingApiLabel('联系人'),
    contactMobile: buildPendingApiLabel('联系电话'),
    status: InterviewStatus.PendingConfirmation,
    statusBadge: getInterviewStatusBadge(InterviewStatus.PendingConfirmation),
    actionViewModel: buildInterviewActionViewModel(InterviewStatus.Completed),
    auditEvidenceSummary: null,
    roundLabel: '第 1 轮',
    note: '真实面试列表/详情 API 未稳定，当前先走平台端 mock/adapter 双态面试跟进主链路。',
    deliverySummary: {
      applicationStatusLabel: '已投递',
      leadStatusLabel: '跟进中',
      submittedAtLabel: '2026-07-08 14:20',
    },
    candidateMaterialSummary: {
      resumeSnapshotLabel: '已同步简历快照',
      attachmentResumeLabel: '附件简历已上传',
      disabilityCertificationLabel: '残疾证审核已完成',
    },
    accessibilitySummary: {
      needs: ['视频面试字幕支持'],
      supportNote: '候选人希望先记录面试结果，再安排下一轮沟通。',
    },
    timeline: [
      {
        key: 'interview-dev-1-t0',
        time: '2026-07-09 09:00',
        title: '进入待记录结果',
        summary: '本轮面试已结束，等待平台记录结果并回到列表继续处理。',
      },
      {
        key: 'interview-dev-1-t1',
        time: '2026-07-08 15:30',
        title: '完成面试',
        summary: '企业反馈候选人沟通顺畅，等待记录最终结果。',
      },
    ],
  },
];

let devInterviewRows = [...devFixtureRows];

export async function listAdminInterviews(): Promise<AdminInterviewListViewModel> {
  const detailsById = Object.fromEntries(devInterviewRows.map((row) => [row.interviewId, row]));

  return {
    rows: devInterviewRows.map(toInterviewRowViewModel),
    detailsById,
    filterOptions: {
      statuses: [
        { value: 'all', label: '全部状态' },
        ...Object.values(InterviewStatus).map((status) => ({
          value: status,
          label: interviewStatusMeta[status].label,
        })),
      ],
      companies: [{ value: 'yunzhou', label: '云舟科技' }],
      jobs: [{ value: 'frontend-ops', label: '前端运营助理' }],
      cities: [{ value: 'hangzhou', label: '杭州' }],
      handlers: [{ value: 'pending-api', label: `运营客服${INTERVIEW_API_PENDING_PREFIX}` }],
      sources: [{ value: 'platform-record', label: INTERVIEW_FIXTURE_SOURCE_LABEL }],
    },
    groupSummary: [
      {
        key: 'pendingConfirmation',
        label: interviewStatusMeta[InterviewStatus.PendingConfirmation].label,
        count: devInterviewRows.filter((row) => row.status === InterviewStatus.PendingConfirmation).length,
        description: '等待求职者确认的面试记录，真实数量以后端返回为准。',
      },
      {
        key: 'today',
        label: '今日面试',
        count: devInterviewRows.filter((row) => row.status === InterviewStatus.PendingInterview || row.status === InterviewStatus.Completed).length,
        description: '当前双态 fixture 中需要平台继续处理的面试记录。',
      },
      {
        key: 'needsResult',
        label: '待记录结果',
        count: devInterviewRows.filter((row) => row.status === InterviewStatus.Completed).length,
        description: '当前可直接在平台端记录结果的面试记录。',
      },
    ],
    readinessMessage: INTERVIEW_READINESS_MESSAGE,
  };
}

export async function recordAdminInterviewResult(
  payload: AdminInterviewRecordResultPayload,
): Promise<AdminInterviewDetailViewModel> {
  const current = devInterviewRows.find((row) => row.interviewId === payload.interviewId);

  if (!current) {
    throw new Error('面试记录不存在');
  }

  const nextStatus = payload.result;
  const nextTime = '2026-07-09 15:00';
  const nextLabel = nextStatus === InterviewStatus.Passed ? '面试通过' : '面试未通过';
  const nextSummary = payload.note;
  const updated: AdminInterviewDetailViewModel = {
    ...current,
    status: nextStatus,
    statusBadge: getInterviewStatusBadge(nextStatus),
    note: payload.note,
    actionViewModel: {
      ...buildInterviewActionViewModel(nextStatus),
      actionExecuted: true,
      refreshNeeded: true,
      safeMessage: `${nextLabel}已记录`,
      auditEvidenceSummary: `${nextTime} 平台记录面试结果：${nextLabel}`,
    },
    auditEvidenceSummary: `${nextTime} 平台记录面试结果：${nextLabel}`,
    timeline: [
      {
        key: `${payload.interviewId}-result-${Date.now()}`,
        time: nextTime,
        title: nextLabel,
        summary: nextSummary,
      },
      ...current.timeline,
    ],
  };

  devInterviewRows = devInterviewRows.map((row) => (row.interviewId === payload.interviewId ? updated : row));
  return updated;
}
