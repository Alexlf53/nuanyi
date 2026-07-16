'use client';

import { EditOutlined, InfoCircleOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import { Button, Card, Col, Row, Space, Tag, Typography } from 'antd';

interface CompanyHomepageSection {
  title: string;
  description: string;
  href?: string;
  actionLabel?: string;
  actionIcon?: ReactNode;
}

const companySections: readonly CompanyHomepageSection[] = [
  {
    title: '公司基本信息',
    description: '维护公司认证、联系信息、Logo 与证照材料。',
    href: '/company/profile',
  },
  {
    title: '公司福利',
    description: '展示公司为员工提供的福利与保障。',
    href: '/company/benefits',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
  {
    title: '公司介绍',
    description: '完善公司文化、团队与发展故事。',
    href: '/company/introduction',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
  {
    title: '主营业务',
    description: '补充核心产品、服务与行业能力。',
    href: '/company/business',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
  {
    title: '公司相册',
    description: '管理公司环境、活动与团队图片。',
    href: '/company/album',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
  {
    title: '人才发展',
    description: '展示人才培养、晋升与成长路径。',
    href: '/company/talent-development',
    actionLabel: '查看准备状态',
    actionIcon: <InfoCircleOutlined />,
  },
];

export function CompanyHomepageBoard() {
  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <Card>
        <Space orientation="vertical" size={8}>
          <Typography.Title level={2} style={{ margin: 0 }}>
            公司主页
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            集中维护对外展示的公司信息与雇主品牌内容。
          </Typography.Paragraph>
        </Space>
      </Card>

      <Row gutter={[16, 16]}>
        {companySections.map((section) => (
          <Col key={section.title} xs={24} md={12} xl={8}>
            <Card title={section.title} style={{ height: '100%' }}>
              <Space orientation="vertical" size={16} style={{ width: '100%' }}>
                <Typography.Paragraph type="secondary" style={{ minHeight: 44, margin: 0 }}>
                  {section.description}
                </Typography.Paragraph>
                {section.href ? (
                  <Button href={section.href} type="primary" icon={section.actionIcon ?? <EditOutlined />}>
                    {section.actionLabel ?? '进入维护'}
                  </Button>
                ) : (
                  <Tag color="default">待配置</Tag>
                )}
              </Space>
            </Card>
          </Col>
        ))}
      </Row>
    </Space>
  );
}
