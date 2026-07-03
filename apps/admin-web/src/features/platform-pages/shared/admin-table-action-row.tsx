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
  href?: ButtonProps['href'];
  loading?: boolean;
  onClick?: ButtonProps['onClick'];
  target?: ButtonProps['target'];
};

export function AdminTableActionButton({
  children,
  danger,
  disabled,
  href,
  loading,
  onClick,
  target,
}: AdminTableActionButtonProps) {
  return (
    <Button
      danger={danger}
      disabled={disabled}
      href={href}
      loading={loading}
      target={target}
      type="link"
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
