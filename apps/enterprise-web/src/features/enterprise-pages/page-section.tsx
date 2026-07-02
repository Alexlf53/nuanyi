'use client';

import type { ReactNode } from 'react';
import { Button, Card, Flex, Space, Typography } from 'antd';

interface PageSectionProps {
  title: string;
  description: string;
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
  primaryAction,
  secondaryAction,
}: PageSectionProps) {
  return (
    <Card>
      <Flex justify="space-between" align="flex-start" gap={24} wrap>
        <Space orientation="vertical" size={8}>
          <h1 className="sr-only">{title}</h1>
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
