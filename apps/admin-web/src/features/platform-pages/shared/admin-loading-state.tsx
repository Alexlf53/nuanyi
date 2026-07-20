'use client';

import { Card, Skeleton, Space, Spin, Typography } from 'antd';
import type { ReactNode } from 'react';

const { Text } = Typography;

type AdminInlineLoadingStateProps = {
  title: string;
  description: string;
  className?: string;
};

export function AdminInlineLoadingState({
  title,
  description,
  className,
}: AdminInlineLoadingStateProps) {
  return (
    <div
      className={['admin-inline-loading-state', className].filter(Boolean).join(' ')}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Space align="start" size={12}>
        <Spin size="small" />
        <Space direction="vertical" size={0}>
          <Text strong>{title}</Text>
          <Text type="secondary">{description}</Text>
        </Space>
      </Space>
    </div>
  );
}

type AdminCardLoadingSkeletonProps = {
  title?: string;
  description?: string;
  rows?: number;
  className?: string;
};

export function AdminCardLoadingSkeleton({
  title = '正在加载数据',
  description = '请稍候，内容读取完成后会自动显示。',
  rows = 4,
  className,
}: AdminCardLoadingSkeletonProps) {
  return (
    <div
      className={['admin-card-loading-skeleton', className].filter(Boolean).join(' ')}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Space align="start" size={12}>
        <Spin size="small" />
        <Space direction="vertical" size={0}>
          <Text strong>{title}</Text>
          <Text type="secondary">{description}</Text>
        </Space>
      </Space>
      <Skeleton
        active
        title={{ width: '32%' }}
        paragraph={{ rows, width: Array.from({ length: rows }, (_, index) => (index === rows - 1 ? '46%' : '100%')) }}
      />
    </div>
  );
}

type AdminPanelLoadingCardProps = {
  title: ReactNode;
  rows?: number;
};

export function AdminPanelLoadingCard({ title, rows = 4 }: AdminPanelLoadingCardProps) {
  return (
    <Card title={title} className="admin-fill-card">
      <AdminCardLoadingSkeleton rows={rows} />
    </Card>
  );
}
