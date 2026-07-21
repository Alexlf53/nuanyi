'use client';

import { Space } from 'antd';
import type { ReactNode } from 'react';

export function AdminPageShell({ children }: { children: ReactNode }) {
  return (
    <Space orientation="vertical" size={16} className="admin-main-stack admin-page-stack">
      {children}
    </Space>
  );
}
