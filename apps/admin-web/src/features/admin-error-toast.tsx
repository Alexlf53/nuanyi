'use client';

import { message } from 'antd';
import { useEffect } from 'react';

import { isAdminNetworkBusyMessage } from './platform-pages/shared/admin-api-client';

export function AdminErrorToast({ content }: { content: string | null | undefined }) {
  useEffect(() => {
    if (content && !isAdminNetworkBusyMessage(content) && content !== '登录状态已失效，请重新登录') {
      void message.error({ content, key: `admin-error:${content}` });
    }
  }, [content]);

  return null;
}
