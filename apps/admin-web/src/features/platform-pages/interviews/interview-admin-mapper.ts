import { InterviewStatus, interviewStatusMeta } from '@nuanyi/shared-kernel';
import { buildAdminRealActionResultViewModel } from '../shared/admin-rbac-viewmodel-seams';
import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';
import type {
  AdminInterviewActionViewModel,
  AdminInterviewDetailViewModel,
  AdminInterviewDisplayTab,
  AdminInterviewListViewModel,
  AdminInterviewRowViewModel,
} from './interview-admin-contract';
import type { AdminInterviewApiDetailDto, AdminInterviewApiListItemDto } from './interview-admin-client';
import {
  INTERVIEW_ACTION_DISABLED_REASON,
  INTERVIEW_API_PENDING_PREFIX,
  INTERVIEW_FIXTURE_SOURCE_LABEL,
  INTERVIEW_READINESS_MESSAGE,
} from './interview-admin-policy';

const interviewDisplayStatusLabelMap: Record<AdminInterviewDisplayTab, string> = {
  pending_confirmation: '待确认',
  pending_interview: '待面试',
  passed: '通过',
  not_passed: '未通过',
  exception: '异常',
};

const emptyDeliverySummary = {
  applicationStatusLabel: '未提供',
  leadStatusLabel: '未提供',
  submittedAtLabel: '未提供',
};

const emptyCandidateMaterialSummary = {
  resumeSnapshotLabel: '未提供',
  attachmentResumeLabel: '未提供',
  disabilityCertificationLabel: '未提供',
};

const emptyAccessibilitySummary = {
  needs: ['未提供'],
  supportNote: '未提供',
};

export function buildPendingApiLabel(label: string): string {
  return `${INTERVIEW_API_PENDING_PREFIX}${label}`;
}

function toNonEmptyText(value: string | null | undefined, fallback = '未提供') {
  return value?.trim() || fallback;
}

function toSourceLabel(value?: 'candidate' | 'enterprise' | 'platform' | 'system') {
  if (value === 'candidate') return '求职者';
  if (value === 'enterprise') return '企业';
  if (value === 'platform') return '平台';
  if (value === 'system') return '系统';
  return '未提供';
}

function getLatestSourceLabel(detail: AdminInterviewApiDetailDto) {
  return toSourceLabel(detail.statusHistory?.at(-1)?.sourceType);
}

function getCandidateSummary(detail: AdminInterviewApiDetailDto) {
  const candidate = detail.candidate;
  return [candidate?.mobileMasked, detail.candidateSummary].filter(Boolean).join(' / ') || '未提供';
}

function mapFollowRecords(detail: AdminInterviewApiDetailDto) {
  return (detail.followRecords ?? []).map((record) => ({
    key: record.followId,
    time: record.createdAt,
    operator: toNonEmptyText(record.operatorId, '平台'),
    note: record.note,
  }));
}

function mapTimeline(detail: AdminInterviewApiDetailDto) {
  const statusTimeline = (detail.statusHistory ?? []).map((item) => ({
    key: item.historyId,
    time: item.createdAt,
    title: `状态更新：${getInterviewStatusBadge(toInterviewStatus(item.toStatus)).label}`,
    summary: [toSourceLabel(item.sourceType), item.remark].filter(Boolean).join(' / '),
  }));

  const customTimeline = (detail.timeline ?? []).map((item, index) => ({
    key: `${detail.interviewId}-timeline-${index}`,
    time: item.time,
    title: item.title,
    summary: item.summary,
  }));

  return [...statusTimeline, ...customTimeline];
}

export function toDisplayStatus(status: InterviewStatus): AdminInterviewDisplayTab {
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

export function toInterviewStatus(status: string): InterviewStatus {
  const candidates = new Set(Object.values(InterviewStatus));
  if (candidates.has(status as InterviewStatus)) {
    return status as InterviewStatus;
  }
  throw new Error(`暂不支持的面试状态：${status}`);
}

export function getInterviewStatusBadge(status: InterviewStatus): AdminStatusBadgeMeta {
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

export function buildInterviewActionViewModel(status: InterviewStatus): AdminInterviewActionViewModel {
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

export function toInterviewDetailViewModel(detail: AdminInterviewApiDetailDto): AdminInterviewDetailViewModel {
  const status = toInterviewStatus(detail.status);
  const latestNote = detail.latestRemark ?? detail.latestFollowupSummary ?? detail.remark ?? '暂无最新跟进';

  return {
    key: detail.interviewId,
    interviewId: detail.interviewId,
    deliveryId: detail.deliveryId ?? detail.applicationId ?? '未提供',
    candidateName: toNonEmptyText(detail.candidate?.name ?? detail.candidateName),
    candidateSummary: getCandidateSummary(detail),
    jobTitle: toNonEmptyText(detail.job?.title ?? detail.jobTitle),
    companyName: toNonEmptyText(detail.company?.companyName ?? detail.companyName),
    cityLabel: toNonEmptyText(detail.cityLabel),
    handlerName: toNonEmptyText(detail.handlerName, '平台'),
    sourceLabel: detail.sourceLabel ?? getLatestSourceLabel(detail),
    scheduledAtLabel: toNonEmptyText(detail.scheduledAt ?? detail.interviewTime ?? detail.scheduledAtLabel),
    interviewModeLabel: toNonEmptyText(detail.contactMethod ?? detail.interviewMethod ?? detail.interviewModeLabel),
    locationLabel: toNonEmptyText(detail.addressOrLink ?? detail.interviewAddress ?? detail.locationLabel),
    contactName: toNonEmptyText(detail.contactName),
    contactMobile: toNonEmptyText(detail.contactPhone ?? detail.contactMobile),
    status,
    displayStatus: toDisplayStatus(status),
    statusBadge: getInterviewStatusBadge(status),
    actionViewModel: buildInterviewActionViewModel(status),
    auditEvidenceSummary: detail.auditEvidenceSummary ?? null,
    roundLabel: detail.roundLabel ?? '未提供',
    note: latestNote,
    followRecords: mapFollowRecords(detail),
    deliverySummary: detail.deliverySummary ?? emptyDeliverySummary,
    candidateMaterialSummary: detail.candidateMaterialSummary ?? emptyCandidateMaterialSummary,
    accessibilitySummary: detail.accessibilitySummary ?? emptyAccessibilitySummary,
    timeline: mapTimeline(detail),
  };
}

export function toInterviewRowViewModel(detail: AdminInterviewDetailViewModel): AdminInterviewRowViewModel {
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
    displayStatus: detail.displayStatus,
    statusBadge: detail.statusBadge,
    actionViewModel: detail.actionViewModel,
    auditEvidenceSummary: detail.auditEvidenceSummary,
  };
}

export function buildInterviewListViewModel(
  details: AdminInterviewDetailViewModel[],
  readinessMessage = INTERVIEW_READINESS_MESSAGE,
  includeDetails = true,
): AdminInterviewListViewModel {
  const detailsById = includeDetails ? Object.fromEntries(details.map((row) => [row.interviewId, row])) : {};

  return {
    rows: details.map(toInterviewRowViewModel),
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
      companies: Array.from(new Set(details.map((row) => row.companyName))).map((label) => ({ value: label, label })),
      jobs: Array.from(new Set(details.map((row) => row.jobTitle))).map((label) => ({ value: label, label })),
      cities: Array.from(new Set(details.map((row) => row.cityLabel))).map((label) => ({ value: label, label })),
      handlers: Array.from(new Set(details.map((row) => row.handlerName))).map((label) => ({ value: label, label })),
      sources: Array.from(new Set(details.map((row) => row.sourceLabel))).map((label) => ({ value: label, label })),
    },
    groupSummary: [
      {
        key: 'pendingConfirmation',
        label: interviewDisplayStatusLabelMap.pending_confirmation,
        count: details.filter((row) => row.displayStatus === 'pending_confirmation').length,
        description: '等待求职者确认的面试记录。',
      },
      {
        key: 'pendingInterview',
        label: interviewDisplayStatusLabelMap.pending_interview,
        count: details.filter((row) => row.displayStatus === 'pending_interview').length,
        description: '已接受、待面试、待记录结果统一归到待面试。',
      },
      {
        key: 'passed',
        label: interviewDisplayStatusLabelMap.passed,
        count: details.filter((row) => row.displayStatus === 'passed').length,
        description: '已记录通过结果的面试记录。',
      },
      {
        key: 'notPassed',
        label: interviewDisplayStatusLabelMap.not_passed,
        count: details.filter((row) => row.displayStatus === 'not_passed').length,
        description: '已记录未通过结果的面试记录。',
      },
      {
        key: 'exception',
        label: interviewDisplayStatusLabelMap.exception,
        count: details.filter((row) => row.displayStatus === 'exception').length,
        description: '已拒绝、已取消、已超时统一归为异常。',
      },
    ],
    readinessMessage,
  };
}

export function buildFallbackInterviewApiRow(detail: Partial<AdminInterviewApiListItemDto> = {}): AdminInterviewApiDetailDto {
  return {
    interviewId: detail.interviewId ?? 'interview-dev-1',
    deliveryId: detail.deliveryId ?? 'delivery-dev-1',
    candidateName: detail.candidateName ?? '张小雨',
    candidateSummary: detail.candidateSummary ?? '简历、联系方式与材料信息未提供',
    jobTitle: detail.jobTitle ?? '前端运营助理',
    companyName: detail.companyName ?? '云舟科技',
    cityLabel: detail.cityLabel ?? '杭州',
    handlerName: detail.handlerName ?? `运营客服${INTERVIEW_API_PENDING_PREFIX}`,
    sourceLabel: detail.sourceLabel ?? INTERVIEW_FIXTURE_SOURCE_LABEL,
    scheduledAt: detail.scheduledAt ?? buildPendingApiLabel('面试时间'),
    interviewModeLabel: detail.interviewModeLabel ?? buildPendingApiLabel('面试方式'),
    locationLabel: detail.locationLabel ?? buildPendingApiLabel('地点或会议链接'),
    contactName: detail.contactName ?? buildPendingApiLabel('联系人'),
    contactMobile: detail.contactMobile ?? buildPendingApiLabel('联系电话'),
    status: detail.status ?? InterviewStatus.Completed,
    roundLabel: detail.roundLabel ?? '第 1 轮',
    latestRemark: detail.latestRemark ?? '暂无最新备注',
    latestFollowupSummary: detail.latestFollowupSummary ?? null,
    auditEvidenceSummary: detail.auditEvidenceSummary ?? null,
    deliverySummary: detail.deliverySummary,
    candidateMaterialSummary: detail.candidateMaterialSummary,
    accessibilitySummary: detail.accessibilitySummary,
    timeline: detail.timeline ?? [
      {
        time: '2026-07-09 09:00',
        title: '进入待记录结果',
        summary: '本轮面试已结束，等待平台记录结果并回到列表继续处理。',
      },
      {
        time: '2026-07-08 15:30',
        title: '完成面试',
        summary: '企业反馈候选人沟通顺畅，等待记录最终结果。',
      },
    ],
  };
}
