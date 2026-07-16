'use client';

import { Alert, Space } from 'antd';

import { PageSection } from './page-section';

interface CompanyContentReadinessBoardProps {
  title: string;
  description: string;
  stopLine: string;
}

export function CompanyContentReadinessBoard({
  title,
  description,
  stopLine,
}: CompanyContentReadinessBoardProps) {
  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection title={title} description={description} />
      <Alert
        type="info"
        showIcon
        title={`${title}暂不支持保存`}
        description={`${stopLine} 待接口契约就绪后再开放维护，当前不会保存或展示本地临时数据。`}
      />
    </Space>
  );
}
