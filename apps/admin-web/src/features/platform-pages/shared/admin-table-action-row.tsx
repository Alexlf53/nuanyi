'use client';

import { Button, Space } from 'antd';
import type { ButtonProps } from 'antd';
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

type AdminTableActionButtonProps = {
  children: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  onClick?: ButtonProps['onClick'];
};

export function AdminTableActionButton({
  children,
  danger,
  disabled,
  loading,
  onClick,
}: AdminTableActionButtonProps) {
  return (
    <Button
      danger={danger}
      disabled={disabled}
      loading={loading}
      type="link"
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
