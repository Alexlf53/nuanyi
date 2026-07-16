'use client';

import { Alert, Space } from 'antd';

import { PageSection } from './page-section';

export function CompanyBenefitsReadinessBoard() {
  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        title="公司福利"
        description="公司福利将用于完善对外展示的雇主品牌信息。"
      />
      <Alert
        type="info"
        showIcon
        title="公司福利暂不支持保存"
        description="当前公司资料 API 未提供福利字段和稳定写入契约。待接口契约就绪后再开放维护，当前不会保存或展示本地临时数据。"
      />
    </Space>
  );
}
