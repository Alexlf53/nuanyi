'use client';

import { Card, Flex, Space, Typography } from 'antd';
import Link from 'next/link';
import type { ReactNode } from 'react';

const { Text } = Typography;

type InfoPanelItem = {
  key: string;
  title: string;
  detail: string;
  href?: string;
  tag?: ReactNode;
};

type InfoPanelProps = {
  title: string;
  icon: ReactNode;
  items: InfoPanelItem[];
};

export function InfoPanel({ title, icon, items }: InfoPanelProps) {
  return (
    <Card title={<Space>{icon}{title}</Space>} className="admin-fill-card">
      <Space orientation="vertical" size={14} className="admin-panel-list">
        {items.map((item) => (
          <div className="admin-panel-item" key={item.key}>
            <Flex justify="space-between" align="start" gap={12}>
              <Space orientation="vertical" size={2}>
                {item.href ? <Link href={item.href}><Text strong>{item.title}</Text></Link> : <Text strong>{item.title}</Text>}
                <Text type="secondary">{item.detail}</Text>
              </Space>
              {item.tag}
            </Flex>
          </div>
        ))}
      </Space>
    </Card>
  );
}
