'use client';

import { Alert, Drawer, Empty, Pagination, Space, Spin, Typography } from 'antd';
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
      size={520}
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
          <section className="admin-log-profile-card" aria-label="企业资料">
            <Text strong className="admin-log-section-title">企业资料</Text>
            <div className="admin-log-profile-grid">
              <div className="admin-log-profile-item">
                <Text type="secondary">企业管理员手机号</Text>
                <Text strong>{detail.profile.adminMobile}</Text>
              </div>
              <div className="admin-log-profile-item">
                <Text type="secondary">统一社会信用代码</Text>
                <Text strong>{detail.profile.unifiedSocialCreditCode}</Text>
              </div>
              <div className="admin-log-profile-item admin-log-profile-item-wide">
                <Text type="secondary">企业全称</Text>
                <Text strong>{detail.profile.companyName}</Text>
              </div>
            </div>
          </section>
          {detail.logs.length ? (
            <section className="admin-log-list-panel" aria-label="审核日志列表">
              <Text strong className="admin-log-section-title">审核日志</Text>
              <ol className="admin-log-list">
                {detail.logs.map((log) => (
                  <li className="admin-log-item" key={`${log.operation}-${log.time}-${log.remark || '-'}`}>
                    <div className="admin-log-item-marker" aria-hidden="true" />
                    <Space orientation="vertical" size={4} className="admin-log-item-body">
                      <Text strong>{log.operation}</Text>
                      <Text type="secondary">{log.time}</Text>
                      <Text className="admin-log-remark">备注：{log.remark || '-'}</Text>
                    </Space>
                  </li>
                ))}
              </ol>
              <div className="admin-log-pagination">
                <Pagination
                  current={detail.pagination.page}
                  pageSize={detail.pagination.pageSize}
                  total={detail.pagination.total}
                  showSizeChanger={false}
                  onChange={onPageChange}
                />
              </div>
            </section>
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
