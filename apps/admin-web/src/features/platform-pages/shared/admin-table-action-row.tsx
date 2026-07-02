'use client';

import { Space } from 'antd';
import type { ReactNode } from 'react';

type AdminTableActionRowProps = {
  children: ReactNode;
};

export function AdminTableActionRow({ children }: AdminTableActionRowProps) {
  return (
    <div className="admin-table-actions">
      <Space size={8} className="admin-table-action-row">
        {children}
      </Space>
    </div>
  );
}
