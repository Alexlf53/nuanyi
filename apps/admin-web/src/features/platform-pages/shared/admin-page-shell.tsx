'use client';

import { Space } from 'antd';
import type { ReactNode } from 'react';

export function AdminPageShell({ children }: { children: ReactNode }) {
  return (
    // 统一页面纵向节奏，配合 CSS 最小高度策略避免不同菜单切换时半屏留白。
    <Space orientation="vertical" size={16} className="admin-main-stack admin-page-stack">
      {children}
    </Space>
  );
}
