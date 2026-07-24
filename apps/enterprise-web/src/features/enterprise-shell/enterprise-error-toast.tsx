'use client';

import { message } from 'antd';
import { useEffect } from 'react';

import { isEnterpriseNetworkBusyMessage } from '../enterprise-session/enterprise-api-error';

export function EnterpriseErrorToast({ content }: { content: string | null | undefined }) {
  useEffect(() => {
    if (content && !isEnterpriseNetworkBusyMessage(content) && content !== '登录状态已失效，请重新登录后继续操作。') {
      void message.error({ content, key: `enterprise-error:${content}` });
    }
  }, [content]);

  return null;
}
