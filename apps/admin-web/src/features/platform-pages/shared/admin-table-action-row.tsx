'use client';

import { Button, Popconfirm, Space } from 'antd';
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
  className?: string;
  confirm?: {
    cancelText?: string;
    okText?: string;
    onConfirm: () => void;
    title: string;
  };
  danger?: boolean;
  disabled?: boolean;
  href?: ButtonProps['href'];
  loading?: boolean;
  onClick?: ButtonProps['onClick'];
  target?: ButtonProps['target'];
  type?: ButtonProps['type'];
};

export function AdminTableActionButton({
  children,
  className,
  confirm,
  danger,
  disabled,
  href,
  loading,
  onClick,
  target,
  type = 'link',
}: AdminTableActionButtonProps) {
  const button = type === 'link' ? (
    <Button
      className={className}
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
  ) : (
    <Button
      className={className}
      danger={danger}
      disabled={disabled}
      href={href}
      loading={loading}
      target={target}
      type={type}
      onClick={onClick}
    >
      {children}
    </Button>
  );

  if (!confirm) {
    return button;
  }

  return (
    <Popconfirm
      title={confirm.title}
      okText={confirm.okText ?? '确认'}
      cancelText={confirm.cancelText ?? '取消'}
      placement="top"
      onConfirm={confirm.onConfirm}
    >
      {button}
    </Popconfirm>
  );
}
