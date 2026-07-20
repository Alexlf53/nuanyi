'use client';

import { EditOutlined, InfoCircleOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Button, Card, Menu, Space, Typography } from 'antd';

interface CompanyHomepageSection {
  key: string;
  title: string;
  description: string;
  href: string;
  actionLabel: string;
  actionIcon: ReactNode;
}

const companySections: readonly CompanyHomepageSection[] = [
  {
    key: 'profile',
    title: '公司基本信息',
    description: '维护公司认证、联系信息、Logo 与证照材料。',
    href: '/company/profile',
    actionLabel: '进入维护',
    actionIcon: <EditOutlined />,
  },
  {
    key: 'benefits',
    title: '公司福利',
    description: '展示公司为员工提供的福利与保障。',
    href: '/company/benefits',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
  {
    key: 'introduction',
    title: '公司介绍',
    description: '完善公司文化、团队与发展故事。',
    href: '/company/introduction',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
  {
    key: 'business',
    title: '主营业务',
    description: '补充核心产品、服务与行业能力。',
    href: '/company/business',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
  {
    key: 'album',
    title: '公司相册',
    description: '管理公司环境、活动与团队图片。',
    href: '/company/album',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
  {
    key: 'talent-development',
    title: '人才发展',
    description: '展示人才培养、晋升与成长路径。',
    href: '/company/talent-development',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
];

export function CompanyHomepageBoard() {
  const [selectedSectionKey, setSelectedSectionKey] = useState(companySections[0].key);
  const selectedSection = companySections.find((section) => section.key === selectedSectionKey) ?? companySections[0];

  return (
    <div className="enterprise-page-stack enterprise-company-homepage-layout">
      <Card className="enterprise-company-homepage-navigation" title="公司主页设置">
        <Menu
          mode="inline"
          selectedKeys={[selectedSection.key]}
          items={companySections.map((section) => ({ key: section.key, label: section.title }))}
          onClick={({ key }) => setSelectedSectionKey(key)}
        />
      </Card>

      <Card className="enterprise-company-homepage-detail" title={selectedSection.title}>
        <Space orientation="vertical" size={20} style={{ width: '100%' }}>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            {selectedSection.description}
          </Typography.Paragraph>
          <Button href={selectedSection.href} type="primary" icon={selectedSection.actionIcon}>
            {selectedSection.actionLabel}
          </Button>
        </Space>
      </Card>
    </div>
  );
}
