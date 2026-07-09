import { InterviewStatus } from '@nuanyi/shared-kernel';
import type {
  AdminInterviewDetailViewModel,
  AdminInterviewFollowupPayload,
  AdminInterviewRecordResultPayload,
  AdminInterviewSetStatusPayload,
} from './interview-admin-contract';
import {
  buildFallbackInterviewApiRow,
  buildInterviewActionViewModel,
  getInterviewStatusBadge,
  toDisplayStatus,
  toInterviewDetailViewModel,
} from './interview-admin-mapper';

let fallbackDetails: AdminInterviewDetailViewModel[] = [toInterviewDetailViewModel(buildFallbackInterviewApiRow())];

export async function listFallbackAdminInterviews() {
  return fallbackDetails;
}

export async function recordFallbackAdminInterviewResult(payload: AdminInterviewRecordResultPayload) {
  const current = fallbackDetails.find((row) => row.interviewId === payload.interviewId);
  if (!current) {
    throw new Error('面试记录不存在');
  }

  const nextTime = '2026-07-09 15:00';
  const nextLabel = payload.result === InterviewStatus.Passed ? '面试通过' : '面试未通过';
  const updated: AdminInterviewDetailViewModel = {
    ...current,
    status: payload.result,
    displayStatus: toDisplayStatus(payload.result),
    statusBadge: getInterviewStatusBadge(payload.result),
    note: payload.note,
    actionViewModel: {
      ...buildInterviewActionViewModel(payload.result),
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
        summary: payload.note,
      },
      ...current.timeline,
    ],
  };

  fallbackDetails = fallbackDetails.map((row) => (row.interviewId === payload.interviewId ? updated : row));
  return updated;
}

export async function recordFallbackAdminInterviewFollowup(payload: AdminInterviewFollowupPayload) {
  const current = fallbackDetails.find((row) => row.interviewId === payload.interviewId);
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

  fallbackDetails = fallbackDetails.map((row) => (row.interviewId === payload.interviewId ? updated : row));
  return updated;
}

export async function recordFallbackAdminInterviewStatus(payload: AdminInterviewSetStatusPayload) {
  const current = fallbackDetails.find((row) => row.interviewId === payload.interviewId);
  if (!current) {
    throw new Error('面试记录不存在');
  }

  const nextTime = '2026-07-09 16:10';
  const nextLabel = getInterviewStatusBadge(payload.status).label;
  const updated: AdminInterviewDetailViewModel = {
    ...current,
    status: payload.status,
    displayStatus: toDisplayStatus(payload.status),
    statusBadge: getInterviewStatusBadge(payload.status),
    note: payload.remark ?? current.note,
    actionViewModel: {
      ...buildInterviewActionViewModel(payload.status),
      actionExecuted: true,
      refreshNeeded: true,
      safeMessage: `${nextLabel}已更新`,
      auditEvidenceSummary: `${nextTime} 平台更新面试状态：${nextLabel}`,
    },
    auditEvidenceSummary: `${nextTime} 平台更新面试状态：${nextLabel}`,
    timeline: [
      {
        key: `${payload.interviewId}-status-${Date.now()}`,
        time: nextTime,
        title: `更新状态：${nextLabel}`,
        summary: payload.remark ?? '平台更新了面试状态',
      },
      ...current.timeline,
    ],
  };

  fallbackDetails = fallbackDetails.map((row) => (row.interviewId === payload.interviewId ? updated : row));
  return updated;
}
