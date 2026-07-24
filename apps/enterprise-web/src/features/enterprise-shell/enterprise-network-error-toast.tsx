'use client';

import { useEffect } from 'react';
import { message } from 'antd';

import { ENTERPRISE_NETWORK_UNAVAILABLE_EVENT } from '../enterprise-session/enterprise-api-transport';
import { ENTERPRISE_NETWORK_BUSY_MESSAGE } from '../enterprise-session/enterprise-api-error';

export function EnterpriseNetworkErrorToast() {
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    const notify = () => {
      messageApi.error({
        content: ENTERPRISE_NETWORK_BUSY_MESSAGE,
        key: ENTERPRISE_NETWORK_UNAVAILABLE_EVENT,
      });
    };
    window.addEventListener(ENTERPRISE_NETWORK_UNAVAILABLE_EVENT, notify);
    return () => window.removeEventListener(ENTERPRISE_NETWORK_UNAVAILABLE_EVENT, notify);
  }, [messageApi]);

  return contextHolder;
}
