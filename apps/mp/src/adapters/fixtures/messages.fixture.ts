import { InterviewStatus } from '@nuanyi/shared-kernel';
import type { ListRuntimeCopy, MessageItem } from '@/types/models';
import { getInterviewStatusView } from '@/adapters/miniapp-interview-status';
import type { MiniappInterviewViewModel } from '@/adapters/miniapp-interview-mapper';

export const messages: MessageItem[] = [
  {
    id: 'msg-1',
    type: '面试通知',
    title: '你收到益达科技的面试邀请',
    summary: '第一轮线上面试已发出，请在投递详情查看安排。',
    interviewStatus: InterviewStatus.PendingConfirmation,
    interviewStatusView: getInterviewStatusView(InterviewStatus.PendingConfirmation),
    createdAt: '10:15',
    unread: true,
    relatedObjectText: '无障碍产品经理',
    mockTarget: { type: 'applicationDetail', applicationId: 'app-1', focus: 'interview' }
  },
  {
    id: 'msg-2',
    type: '投递进度',
    title: '暖云服务正在继续处理你的投递',
    summary: '企业已更新进度，可在投递详情查看完整时间线。',
    createdAt: '昨天',
    unread: false,
    relatedObjectText: '客服质检专员',
    mockTarget: { type: 'applicationDetail', applicationId: 'app-2' }
  },
  {
    id: 'msg-3',
    type: '系统通知',
    title: '残疾人认证待完善',
    summary: '认证资料待完善。',
    createdAt: '周三',
    unread: false,
    relatedObjectText: '认证资料',
    mockTarget: { type: 'disabilityCertification' }
  }
];

export const messageRuntimeCopy: ListRuntimeCopy = {
  loading: {
    state: 'loading',
    title: '正在加载消息',
    description: '正在同步面试通知和投递进展，请稍候。'
  },
  empty: {
    state: 'empty',
    title: '暂无消息',
    description: '当前分类没有消息，小程序内消息和微信订阅消息后续分别接入。'
  },
  error: {
    state: 'error',
    title: '消息暂时加载失败',
    description: '当前网络或服务状态不稳定，稍后可重试刷新。',
    actionText: '重试'
  }
};

export function createInterviewMessageFromApi(interview: MiniappInterviewViewModel): MessageItem {
  return {
    id: `interview-${interview.interviewId}`,
    type: '面试通知',
    title: `${interview.job.companyName}更新了面试进展`,
    summary: `${interview.job.title}：${interview.statusView.label}，请在投递详情查看安排。`,
    interviewStatus: interview.status,
    interviewStatusView: interview.statusView,
    createdAt: interview.updatedAt,
    unread: false,
    relatedObjectText: interview.job.title,
    mockTarget: { type: 'applicationDetail', applicationId: interview.applicationId, focus: 'interview' }
  };
}
