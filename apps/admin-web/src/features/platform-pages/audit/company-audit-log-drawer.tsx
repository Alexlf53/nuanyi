'use client';

import { Alert, Descriptions, Drawer, Empty, List, Space, Spin, Typography } from 'antd';
import type { CompanyOnboardingAuditLogDetail } from './company-onboarding-api';

const { Text } = Typography;

type CompanyAuditLogDrawerProps = {
  detail: CompanyOnboardingAuditLogDetail | null;
  errorMessage?: string | null;
  loading?: boolean;
  open: boolean;
  onClose: () => void;
  onPageChange: (page: number, pageSize: number) => void;
};

export function CompanyAuditLogDrawer({
  detail,
  errorMessage,
  loading,
  open,
  onClose,
  onPageChange,
}: CompanyAuditLogDrawerProps) {
  return (
    <Drawer
      title="审核日志"
      open={open}
      rootClassName="admin-company-log-drawer"
      width={520}
      onClose={onClose}
    >
      {loading ? (
        <div className="admin-drawer-loading">
          <Spin />
        </div>
      ) : errorMessage ? (
        <Alert
          showIcon
          type="error"
          title="日志加载失败"
          description={errorMessage}
        />
      ) : detail ? (
        <Space orientation="vertical" size={18} className="admin-detail-stack">
          <Descriptions bordered column={1} size="middle" title="企业资料">
            <Descriptions.Item label="企业管理员手机号">
              {detail.profile.adminMobile}
            </Descriptions.Item>
            <Descriptions.Item label="统一社会信用代码">
              {detail.profile.unifiedSocialCreditCode}
            </Descriptions.Item>
            <Descriptions.Item label="企业全称">
              {detail.profile.companyName}
            </Descriptions.Item>
          </Descriptions>
          {detail.logs.length ? (
            <List
              className="admin-log-list"
              dataSource={detail.logs}
              itemLayout="vertical"
              pagination={{
                current: detail.pagination.page,
                pageSize: detail.pagination.pageSize,
                total: detail.pagination.total,
                showSizeChanger: false,
                onChange: onPageChange,
              }}
              renderItem={(log) => (
                <List.Item>
                  <Space orientation="vertical" size={4}>
                    <Text strong>{log.operation}</Text>
                    <Text type="secondary">{log.time}</Text>
                    <Text>备注：{log.remark || '-'}</Text>
                  </Space>
                </List.Item>
              )}
            />
          ) : (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无审核日志" />
          )}
        </Space>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请选择企业查看审核日志" />
      )}
    </Drawer>
  );
}
