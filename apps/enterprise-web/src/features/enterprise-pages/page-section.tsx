'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button, Card, Flex, Space, Typography } from 'antd';

interface PageSectionProps {
  title: string;
  description: string;
  primaryAction?: {
    label: string;
    icon?: ReactNode;
    href?: string;
    onClick?: () => void;
  };
  secondaryAction?: {
    label: string;
    icon?: ReactNode;
    href?: string;
    onClick?: () => void;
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
          {secondaryAction ? <PageSectionAction action={secondaryAction} /> : null}
          {primaryAction ? <PageSectionAction action={primaryAction} type="primary" /> : null}
        </Space>
      </Flex>
    </Card>
  );
}

function PageSectionAction(input: {
  action: NonNullable<PageSectionProps['primaryAction']>;
  type?: 'primary';
}) {
  if (!input.action.href && !input.action.onClick) {
    return null;
  }

  const button = (
    <Button type={input.type} icon={input.action.icon} onClick={input.action.onClick}>
      {input.action.label}
    </Button>
  );

  return input.action.href ? <Link href={input.action.href}>{button}</Link> : button;
}
