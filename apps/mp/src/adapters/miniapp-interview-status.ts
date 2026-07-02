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
    label: '已接受',
    tone: 'success',
    isTerminal: false,
    description: '你已接受本轮面试邀约。'
  },
  rejected: {
    label: '已拒绝',
    tone: 'muted',
    isTerminal: true,
    description: '你已拒绝本轮面试邀约，企业可能再次发起邀约。'
  },
  cancelled: {
    label: '已取消',
    tone: 'muted',
    isTerminal: true,
    description: '本轮面试已取消，企业可能再次发起邀约。'
  },
  expired: {
    label: '已超时',
    tone: 'warning',
    isTerminal: true,
    description: '本轮面试已超时，企业可能再次发起邀约。'
  },
  pending_interview: {
    label: '待面试',
    tone: 'info',
    isTerminal: false,
    description: '你已接受邀约，请按约定时间参加面试。'
  },
  completed: {
    label: '已完成',
    tone: 'success',
    isTerminal: false,
    description: '本轮面试已完成，等待企业录入结果。'
  },
  passed: {
    label: '面试通过',
    tone: 'success',
    isTerminal: true,
    description: '本轮面试结果为通过，企业可能再次发起邀约。'
  },
  not_passed: {
    label: '暂未通过',
    tone: 'muted',
    isTerminal: true,
    description: '本轮面试结果为暂未通过，企业可能再次发起邀约。'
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
