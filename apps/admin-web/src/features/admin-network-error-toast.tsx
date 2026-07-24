'use client';

import { useEffect } from 'react';
import { message } from 'antd';

import {
  ADMIN_NETWORK_BUSY_MESSAGE,
  ADMIN_NETWORK_UNAVAILABLE_EVENT,
} from './platform-pages/shared/admin-api-client';

export function AdminNetworkErrorToast() {
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    const notify = () => {
      messageApi.error({
        content: ADMIN_NETWORK_BUSY_MESSAGE,
        key: ADMIN_NETWORK_UNAVAILABLE_EVENT,
      });
    };
    window.addEventListener(ADMIN_NETWORK_UNAVAILABLE_EVENT, notify);
    return () => window.removeEventListener(ADMIN_NETWORK_UNAVAILABLE_EVENT, notify);
  }, [messageApi]);

  return contextHolder;
}
