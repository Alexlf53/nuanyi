'use client';

import { EditOutlined } from '@ant-design/icons';
import { Button, Card, Space, Typography } from 'antd';

export function CompanyHomepageBoard() {
  return (
    <div className="enterprise-page-stack enterprise-company-homepage-layout">
      <Card title="工作时间">
        <Space orientation="vertical" size={20} style={{ width: '100%' }}>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            设置上下班时间、加班情况与休息安排。
          </Typography.Paragraph>
          <Button href="/company/work-schedule" type="primary" icon={<EditOutlined />}>
            管理工作时间
          </Button>
        </Space>
      </Card>
      <Card title="福利待遇">
        <Space orientation="vertical" size={20} style={{ width: '100%' }}>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            选择对求职者公开的福利待遇。
          </Typography.Paragraph>
          <Button href="/company/benefits" type="primary" icon={<EditOutlined />}>
            管理福利待遇
          </Button>
        </Space>
      </Card>
      <Card title="公司介绍">
        <Space orientation="vertical" size={20} style={{ width: '100%' }}>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            维护对求职者公开的公司介绍内容。
          </Typography.Paragraph>
          <Button href="/company/introduction" type="primary" icon={<EditOutlined />}>
            管理公司介绍
          </Button>
        </Space>
      </Card>
      <Card title="人才发展">
        <Space orientation="vertical" size={20} style={{ width: '100%' }}>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            维护对求职者公开的人才发展内容。
          </Typography.Paragraph>
          <Button href="/company/talent-development" type="primary" icon={<EditOutlined />}>
            管理人才发展
          </Button>
        </Space>
      </Card>
      <Card title="公司相册">
        <Space orientation="vertical" size={20} style={{ width: '100%' }}>
          <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
            管理公司环境、活动与团队图片。
          </Typography.Paragraph>
          <Button href="/company/album" type="primary" icon={<EditOutlined />}>
            管理相册
          </Button>
        </Space>
      </Card>
    </div>
  );
}
