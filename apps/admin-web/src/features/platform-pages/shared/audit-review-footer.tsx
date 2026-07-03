'use client';

import { Button, Popconfirm, Space } from 'antd';
import type { ButtonProps } from 'antd';

type AuditReviewFooterAction = {
  confirm?: {
    cancelText?: string;
    okText?: string;
    onConfirm?: () => void;
    title: string;
  };
  danger?: boolean;
  disabled?: boolean;
  key: string;
  label: string;
  loading?: boolean;
  onClick?: () => void;
  type?: ButtonProps['type'];
};

type AuditReviewFooterProps = {
  actions: AuditReviewFooterAction[];
};

export function AuditReviewFooter({ actions }: AuditReviewFooterProps) {
  return (
    <Space className="admin-detail-footer">
      {actions.map((action) => {
        const button = (
          <Button
            key={action.key}
            danger={action.danger}
            disabled={action.disabled}
            loading={action.loading}
            type={action.type}
            onClick={action.confirm ? undefined : action.onClick}
          >
            {action.label}
          </Button>
        );

        if (!action.confirm) {
          return button;
        }

        return (
          <Popconfirm
            key={action.key}
            title={action.confirm.title}
            okText={action.confirm.okText ?? '确认'}
            cancelText={action.confirm.cancelText ?? '取消'}
            placement="top"
            onConfirm={action.confirm.onConfirm ?? action.onClick}
          >
            {button}
          </Popconfirm>
        );
      })}
    </Space>
  );
}
