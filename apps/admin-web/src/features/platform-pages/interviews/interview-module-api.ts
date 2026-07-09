import { InterviewStatus, interviewStatusMeta } from '@nuanyi/shared-kernel';
import type { AdminActionResultViewModel } from '../shared/admin-rbac-viewmodel-seams';
import { buildAdminRealActionResultViewModel } from '../shared/admin-rbac-viewmodel-seams';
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
    statuses: Array<{ value: AdminInterviewDisplayTab | 'all'; label: string }>;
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

export type AdminInterviewFollowupPayload = {
  interviewId: string;
  note: string;
};

const INTERVIEW_READINESS_MESSAGE = '平台端暂未拿到 admin 专属 interview 读写接口，当前继续走本地 mock/adapter 双态主链路。';
const INTERVIEW_ACTION_DISABLED_REASON = '平台端 admin interview 动作接口未开放，当前只保留本地 fallback，不穿透企业端或小程序端接口。';
const INTERVIEW_API_PENDING_PREFIX = '待 API 返回';
const INTERVIEW_FIXTURE_SOURCE_LABEL = '平台代录 readiness fixture';
const interviewDisplayStatusLabelMap: Record<AdminInterviewDisplayTab, string> = {
  pending_confirmation: '待确认',
  pending_interview: '待面试',
  passed: '通过',
  not_passed: '未通过',
  exception: '异常',
};

function buildPendingApiLabel(label: string): string {
  return `${INTERVIEW_API_PENDING_PREFIX}${label}`;
}

function toDisplayStatus(status: InterviewStatus): AdminInterviewDisplayTab {
  if (status === InterviewStatus.PendingConfirmation) return 'pending_confirmation';
  if (
    status === InterviewStatus.Accepted ||
    status === InterviewStatus.PendingInterview ||
    status === InterviewStatus.Completed
  ) {
    return 'pending_interview';
  }
  if (status === InterviewStatus.Passed) return 'passed';
  if (status === InterviewStatus.NotPassed) return 'not_passed';
  return 'exception';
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
    displayStatus: toDisplayStatus(detail.status),
    statusBadge: getInterviewStatusBadge(detail.status),
    actionViewModel: detail.actionViewModel,
    auditEvidenceSummary: detail.auditEvidenceSummary,
  };
}

function getInterviewStatusBadge(status: InterviewStatus): AdminStatusBadgeMeta {
  const displayStatus = toDisplayStatus(status);
  if (displayStatus === 'pending_interview') {
    return {
      label: '待面试',
      tone: 'info',
      description: '已接受或已完成但待记录结果的面试统一归到待面试。',
    };
  }
  if (displayStatus === 'passed') {
    return {
      label: '通过',
      tone: 'success',
      description: '本轮面试结果为通过。',
    };
  }
  if (displayStatus === 'not_passed') {
    return {
      label: '未通过',
      tone: 'muted',
      description: '本轮面试结果为未通过。',
    };
  }
  if (displayStatus === 'exception') {
    return {
      label: '异常',
      tone: 'warning',
      description: '已拒绝、已取消、已超时统一归为异常。',
    };
  }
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
    displayStatus: toDisplayStatus(InterviewStatus.PendingConfirmation),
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
        { value: 'pending_confirmation', label: '待确认' },
        { value: 'pending_interview', label: '待面试' },
        { value: 'passed', label: '通过' },
        { value: 'not_passed', label: '未通过' },
        { value: 'exception', label: '异常' },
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
        label: interviewDisplayStatusLabelMap.pending_confirmation,
        count: devInterviewRows.filter((row) => toDisplayStatus(row.status) === 'pending_confirmation').length,
        description: '等待求职者确认的面试记录。',
      },
      {
        key: 'pendingInterview',
        label: interviewDisplayStatusLabelMap.pending_interview,
        count: devInterviewRows.filter((row) => toDisplayStatus(row.status) === 'pending_interview').length,
        description: '已接受、待面试、待记录结果统一归到待面试。',
      },
      {
        key: 'passed',
        label: interviewDisplayStatusLabelMap.passed,
        count: devInterviewRows.filter((row) => toDisplayStatus(row.status) === 'passed').length,
        description: '已记录通过结果的面试记录。',
      },
      {
        key: 'notPassed',
        label: interviewDisplayStatusLabelMap.not_passed,
        count: devInterviewRows.filter((row) => toDisplayStatus(row.status) === 'not_passed').length,
        description: '已记录未通过结果的面试记录。',
      },
      {
        key: 'exception',
        label: interviewDisplayStatusLabelMap.exception,
        count: devInterviewRows.filter((row) => toDisplayStatus(row.status) === 'exception').length,
        description: '已拒绝、已取消、已超时统一归为异常。',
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
    displayStatus: toDisplayStatus(nextStatus),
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

export async function recordAdminInterviewFollowup(
  payload: AdminInterviewFollowupPayload,
): Promise<AdminInterviewDetailViewModel> {
  const current = devInterviewRows.find((row) => row.interviewId === payload.interviewId);

  if (!current) {
    throw new Error('面试记录不存在');
  }

  const nextTime = '2026-07-09 14:30';
  const updated: AdminInterviewDetailViewModel = {
    ...current,
    note: payload.note,
    actionViewModel: {
      ...current.actionViewModel,
      actionExecuted: true,
      refreshNeeded: true,
      safeMessage: '跟进备注已记录',
      auditEvidenceSummary: `${nextTime} 平台记录面试跟进备注`,
    },
    auditEvidenceSummary: `${nextTime} 平台记录面试跟进备注`,
    timeline: [
      {
        key: `${payload.interviewId}-followup-${Date.now()}`,
        time: nextTime,
        title: '记录跟进',
        summary: payload.note,
      },
      ...current.timeline,
    ],
  };

  devInterviewRows = devInterviewRows.map((row) => (row.interviewId === payload.interviewId ? updated : row));
  return updated;
}
