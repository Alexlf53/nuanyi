'use client';

import { EyeOutlined, PlusOutlined } from '@ant-design/icons';
import { Space } from 'antd';

import { DashboardSummaryCards } from '../enterprise-shell/dashboard-summary-cards';
import { PageSection } from './page-section';

export function DashboardWorkbenchBoard() {
  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        breadcrumb={['企业端', '工作台']}
        title="工作台"
        description="工作台只展示企业需要立即处理的事项：待处理简历、面试待办、在招职位、审核状态提醒和平台提醒。"
        primaryAction={{ label: '快捷发布职位', icon: <PlusOutlined /> }}
        secondaryAction={{ label: '查看简历', icon: <EyeOutlined /> }}
      />
      <DashboardSummaryCards />
    </Space>
  );
}
