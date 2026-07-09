import type { ApplicationStatusTone, InterviewStatus, InterviewStatusView } from '@/types/models';

interface InterviewStatusMeta {
  label: string;
  tone: ApplicationStatusTone;
  description: string;
  isTerminal: boolean;
}

// Mirrors packages/shared-kernel/src/status/interview.ts for the miniapp adapter
// boundary. The mp package does not currently declare a shared-kernel dependency.
export const interviewStatuses = [
  'pending_confirmation',
  'accepted',
  'rejected',
  'cancelled',
  'expired',
  'pending_interview',
  'completed',
  'passed',
  'not_passed'
] as const satisfies readonly InterviewStatus[];

const interviewStatusMeta: Record<InterviewStatus, InterviewStatusMeta> = {
  pending_confirmation: {
    label: '待确认',
    tone: 'warning',
    isTerminal: false,
    description: '企业已发出面试邀约，等待你确认是否参加。'
  },
  accepted: {
    label: '待面试',
    tone: 'info',
    isTerminal: false,
    description: '你已接受邀约，请按约定时间参加面试。'
  },
  rejected: {
    label: '异常',
    tone: 'muted',
    isTerminal: true,
    description: '当前面试邀约未正常继续，请留意企业是否重新发起安排。'
  },
  cancelled: {
    label: '异常',
    tone: 'muted',
    isTerminal: true,
    description: '当前面试邀约未正常继续，请留意企业是否重新发起安排。'
  },
  expired: {
    label: '异常',
    tone: 'warning',
    isTerminal: true,
    description: '当前面试邀约未正常继续，请留意企业是否重新发起安排。'
  },
  pending_interview: {
    label: '待面试',
    tone: 'info',
    isTerminal: false,
    description: '你已接受邀约，请按约定时间参加面试。'
  },
  completed: {
    label: '待面试',
    tone: 'info',
    isTerminal: false,
    description: '面试已结束，正在等待企业反馈最终结果。'
  },
  passed: {
    label: '通过',
    tone: 'success',
    isTerminal: true,
    description: '本轮面试结果为通过，请留意后续安排。'
  },
  not_passed: {
    label: '未通过',
    tone: 'muted',
    isTerminal: true,
    description: '本轮面试结果为未通过，如有新机会企业可能再次联系。'
  }
};

export function getInterviewStatusView(status: InterviewStatus): InterviewStatusView {
  const meta = interviewStatusMeta[status];

  return {
    label: meta.label,
    tone: meta.tone,
    description: meta.description,
    canRespond: status === 'pending_confirmation',
    isTerminal: meta.isTerminal
  };
}
