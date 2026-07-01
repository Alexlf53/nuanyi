'use client';

import { App, ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import type { PropsWithChildren } from 'react';

export function AntdProvider({ children }: PropsWithChildren) {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1A55E3',
          colorInfo: '#1A55E3',
          colorSuccess: '#107C41',
          colorWarning: '#8A4B00',
          colorError: '#D83B01',
          borderRadius: 8,
          fontFamily:
            'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        components: {
          Card: {
            borderRadiusLG: 8,
          },
          Layout: {
            bodyBg: '#F6F8FB',
            headerBg: '#FFFFFF',
            siderBg: '#001529',
          },
          Menu: {
            itemBorderRadius: 6,
          },
        },
      }}
    >
      <App>{children}</App>
    </ConfigProvider>
  );
}
