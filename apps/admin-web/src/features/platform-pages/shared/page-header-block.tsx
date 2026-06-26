'use client';

import { Card, Space, Typography } from 'antd';
import type { ReactNode } from 'react';

const { Paragraph, Text, Title } = Typography;

type PageHeaderBlockProps = {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
};

export function PageHeaderBlock({ eyebrow, title, description, actions }: PageHeaderBlockProps) {
  return (
    <Card>
      <div className="admin-page-heading">
        <div>
          <Text type="secondary">{eyebrow}</Text>
          <Title level={2}>{title}</Title>
          <Paragraph>{description}</Paragraph>
        </div>
        {actions ? <Space size={8} wrap>{actions}</Space> : null}
      </div>
    </Card>
  );
}
