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
    deliveryId: 'delivery-dev-1',
    candidateName: '张小雨',
    candidateSummary: '简历快照、联系方式与敏感材料等待 API 安全字段',
    jobTitle: '前端运营助理',
    companyName: '云舟科技',
    cityLabel: '杭州',
    handlerName: '运营客服待 API 返回',
    sourceLabel: '平台代录 readiness fixture',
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
    note: '真实面试列表/详情 API 未稳定，本页只保留字段口径和安全动作消费位。',
    deliverySummary: {
      applicationStatusLabel: '待 API 返回投递状态',
      leadStatusLabel: '待 API 返回线索状态',
      submittedAtLabel: '待 API 返回投递/邀约时间',
    },
    candidateMaterialSummary: {
      resumeSnapshotLabel: '待 API 返回简历快照安全入口',
      attachmentResumeLabel: '待 API 返回附件简历安全摘要',
      disabilityCertificationLabel: '待 API 返回残疾证审核安全摘要',
    },
    accessibilitySummary: {
      needs: ['待 API 返回无障碍支持需求'],
      supportNote: '无障碍支持字段需等待 API 稳定后由 adapter 收敛。',
    },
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
      deliveryId: row.deliveryId,
      candidateName: row.candidateName,
      candidateSummary: row.candidateSummary,
      jobTitle: row.jobTitle,
      companyName: row.companyName,
      cityLabel: row.cityLabel,
      handlerName: row.handlerName,
      sourceLabel: row.sourceLabel,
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
      handlers: [{ value: 'pending-api', label: '运营客服待 API 返回' }],
      sources: [{ value: 'platform-record', label: '平台代录 readiness fixture' }],
    },
    groupSummary: [
      {
        key: 'pendingConfirmation',
        label: interviewStatusMeta[InterviewStatus.PendingConfirmation].label,
        count: devFixtureRows.filter((row) => row.status === InterviewStatus.PendingConfirmation).length,
        description: '等待求职者确认的面试记录，真实数量以后端返回为准。',
      },
      {
        key: 'today',
        label: '今日面试',
        count: 0,
        description: '今日面试统计等待 API 日期字段后接入。',
      },
      {
        key: 'needsResult',
        label: '待记录结果',
        count: 0,
        description: '面试结果记录动作等待 API action result 后开放。',
      },
    ],
    readinessMessage: '面试真实 API 字段未稳定，当前仅提供平台端页面壳、adapter seam 和安全动作消费位。',
  };
}
