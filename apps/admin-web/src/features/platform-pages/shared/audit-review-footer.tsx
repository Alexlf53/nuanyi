'use client';

import { Button, Space } from 'antd';
import type { ButtonProps } from 'antd';

type AuditReviewFooterAction = {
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
      {actions.map((action) => (
        <Button
          key={action.key}
          danger={action.danger}
          disabled={action.disabled}
          loading={action.loading}
          type={action.type}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      ))}
    </Space>
  );
}
