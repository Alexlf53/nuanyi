import { isJobApiEnabled } from './mp-config';
import { createInterviewMessageFromApi, messageRuntimeCopy, messages } from './mp-fixture';
import { fetchMiniappInterviews } from './miniapp-interview-api';
import { getApplicationRecordData } from './miniapp-application-record-store';
import type { ListScene, MessageItem } from '@/types/models';

export type MessageCenterViewModel = ListScene<MessageItem>;
export type DataSourceState = 'api' | 'fixture' | 'fallback';

export interface LoadableViewModel<T> {
  data: T;
  source: DataSourceState;
  notice?: string;
}

export function getMessages(): MessageCenterViewModel {
  const interviewMessages = getApplicationRecordData().interviewScene.items
    .filter((item) => item.interview)
    .map((item) => ({
      id: `interview-${item.interview!.interviewId ?? item.id}`,
      type: '面试通知' as const,
      title: `${item.job.companyName}更新了面试进展`,
      summary: `${item.job.title}：${item.interview!.statusView.label}，请在投递详情查看安排。`,
      interviewStatus: item.interview!.status,
      interviewStatusView: item.interview!.statusView,
      createdAt: item.interview!.updatedAt ?? item.updatedAt,
      unread: false,
      relatedObjectText: item.job.title,
      mockTarget: { type: 'applicationDetail' as const, applicationId: item.id, focus: 'interview' as const }
    }));

  return {
    items: [
      ...interviewMessages,
      ...messages.filter((item) => item.type !== '面试通知' && !interviewMessages.some((message) => message.id === item.id))
    ],
    runtimeCopy: messageRuntimeCopy
  };
}

export async function loadMessagesWithState(): Promise<LoadableViewModel<MessageCenterViewModel>> {
  if (!isJobApiEnabled()) {
    return {
      data: getMessages(),
      source: 'fixture',
      notice: '当前环境还没有连到面试服务，先展示本地消息；切到 API 数据源后会同步真实面试通知。'
    };
  }

  try {
    const storeMessages = getMessages();
    const interviewMessages = (await fetchMiniappInterviews()).map(createInterviewMessageFromApi);
    const mergedInterviewMessages = interviewMessages.map((message) => (
      storeMessages.items.find((item) => item.id === message.id) ?? message
    ));

    return {
      data: {
        items: [
          ...mergedInterviewMessages,
          ...storeMessages.items.filter((item) => item.type !== '面试通知' && !mergedInterviewMessages.some((message) => message.id === item.id))
        ],
        runtimeCopy: messageRuntimeCopy
      },
      source: 'api',
      notice: mergedInterviewMessages.length === 0 ? '暂未同步到新的面试通知，系统消息和投递消息仍可查看。' : undefined
    };
  } catch {
    return {
      data: getMessages(),
      source: 'fallback',
      notice: '面试通知暂时没有同步成功，已先展示本地消息。稍后可重试刷新。'
    };
  }
}

export async function loadMessages(): Promise<MessageCenterViewModel> {
  return (await loadMessagesWithState()).data;
}

export async function readMessage(messageId: string) {
  const next = getMessages().items.map((item) => item.id === messageId ? { ...item, unread: false } : item);
  return next;
}

export async function readAllMessages() {
  return getMessages().items.map((item) => ({ ...item, unread: false }));
}
