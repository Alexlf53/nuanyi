'use client';

import type { ReactNode } from 'react';
import { Breadcrumb, Button, Card, Flex, Space, Typography } from 'antd';

interface PageSectionProps {
  title: string;
  description: string;
  breadcrumb: string[];
  primaryAction?: {
    label: string;
    icon?: ReactNode;
  };
  secondaryAction?: {
    label: string;
    icon?: ReactNode;
  };
}

export function PageSection({
  title,
  description,
  breadcrumb,
  primaryAction,
  secondaryAction,
}: PageSectionProps) {
  return (
    <Card>
      <Flex justify="space-between" align="flex-start" gap={24} wrap>
        <Space orientation="vertical" size={8}>
          <Breadcrumb items={breadcrumb.map((item) => ({ title: item }))} />
          <Typography.Title level={2} style={{ margin: 0 }}>
            {title}
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ maxWidth: 760, margin: 0 }}>
            {description}
          </Typography.Paragraph>
        </Space>
        <Space wrap>
          {secondaryAction ? <Button icon={secondaryAction.icon}>{secondaryAction.label}</Button> : null}
          {primaryAction ? (
            <Button type="primary" icon={primaryAction.icon}>
              {primaryAction.label}
            </Button>
          ) : null}
        </Space>
      </Flex>
    </Card>
  );
}
