import { isJobApiEnabled } from './mp-config';
import { createInterviewMessageFromApi, messageRuntimeCopy, messages } from './mp-fixture';
import { fetchMiniappInterviews } from './miniapp-interview-api';
import type { ListScene, MessageItem } from '@/types/models';

export type MessageCenterViewModel = ListScene<MessageItem>;
export type DataSourceState = 'api' | 'fixture' | 'fallback';

export interface LoadableViewModel<T> {
  data: T;
  source: DataSourceState;
  notice?: string;
}

export function getMessages(): MessageCenterViewModel {
  return {
    items: messages,
    runtimeCopy: messageRuntimeCopy
  };
}

export async function loadMessagesWithState(): Promise<LoadableViewModel<MessageCenterViewModel>> {
  if (!isJobApiEnabled()) {
    return {
      data: getMessages(),
      source: 'fixture',
      notice: '当前展示本地预览消息，真实消息 API 尚未接入。'
    };
  }

  try {
    const interviewMessages = (await fetchMiniappInterviews()).map(createInterviewMessageFromApi);

    return {
      data: {
        items: [
          ...interviewMessages,
          ...messages.filter((item) => item.type !== '面试通知' && !interviewMessages.some((message) => message.id === item.id))
        ],
        runtimeCopy: messageRuntimeCopy
      },
      source: 'api',
      notice: interviewMessages.length === 0 ? '暂未同步到新的面试通知，系统消息和投递消息仍可查看。' : undefined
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
