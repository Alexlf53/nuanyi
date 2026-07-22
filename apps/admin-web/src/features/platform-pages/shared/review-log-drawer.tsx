'use client';

import { Drawer, Empty, Pagination, Space, Spin, Typography } from 'antd';
import type { ComponentProps, ReactNode } from 'react';

const { Text } = Typography;

export const REVIEW_LOG_DRAWER_COMPONENT = 'ReviewLogDrawer' as const;

export type ReviewLogProfileField = {
  key: string;
  label: string;
  value: ReactNode;
  wide?: boolean;
};

export type ReviewLogItem = {
  key?: string;
  operation: ReactNode;
  time: ReactNode;
  remark?: ReactNode;
};

export type ReviewLogPagination = {
  page: number;
  pageSize: number;
  total: number;
};

export type ReviewLogDrawerDetail = {
  profileFields: ReviewLogProfileField[];
  logs: ReviewLogItem[];
  pagination: ReviewLogPagination;
};

type ReviewLogDrawerProps = {
  detail: ReviewLogDrawerDetail | null;
  emptyDetailDescription: string;
  emptyLogsDescription: string;
  errorDescription?: string;
  errorMessage?: string | null;
  loading?: boolean;
  logAriaLabel?: string;
  logTitle?: string;
  onClose: () => void;
  onPageChange: (page: number, pageSize: number) => void;
  open: boolean;
  profileAriaLabel?: string;
  profileTitle: string;
  rootClassName?: string;
  size?: ComponentProps<typeof Drawer>['size'];
  title: string;
};

function renderLogRemark(remark: ReactNode) {
  return remark === null || remark === undefined || remark === '' ? '-' : remark;
}

function renderReviewLogErrorDescription(errorDescription: string, errorMessage: string) {
  return (
    <Space direction="vertical" size={4}>
      <Text strong>{errorDescription}</Text>
      <Text type="secondary">{errorMessage}</Text>
    </Space>
  );
}

export function ReviewLogDrawer({
  detail,
  emptyDetailDescription,
  emptyLogsDescription,
  errorDescription = '日志加载失败',
  errorMessage,
  loading,
  logAriaLabel = '审核日志列表',
  logTitle = '审核日志',
  onClose,
  onPageChange,
  open,
  profileAriaLabel,
  profileTitle,
  rootClassName = 'admin-company-log-drawer',
  size = 520,
  title,
}: ReviewLogDrawerProps) {
  return (
    <Drawer
      title={title}
      open={open}
      rootClassName={rootClassName}
      size={size}
      onClose={onClose}
      data-review-log-component={REVIEW_LOG_DRAWER_COMPONENT}
    >
      {loading ? (
        <div className="admin-drawer-loading">
          <Spin />
        </div>
      ) : errorMessage ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={renderReviewLogErrorDescription(errorDescription, errorMessage)}
        />
      ) : detail ? (
        <Space orientation="vertical" size={18} className="admin-detail-stack">
          <section className="admin-log-profile-card" aria-label={profileAriaLabel ?? profileTitle}>
            <Text strong className="admin-log-section-title">{profileTitle}</Text>
            <div className="admin-log-profile-grid">
              {detail.profileFields.map((field) => (
                <div
                  className={field.wide ? 'admin-log-profile-item admin-log-profile-item-wide' : 'admin-log-profile-item'}
                  key={field.key}
                >
                  <Text type="secondary">{field.label}</Text>
                  <Text strong>{field.value}</Text>
                </div>
              ))}
            </div>
          </section>
          {detail.logs.length ? (
            <section className="admin-log-list-panel" aria-label={logAriaLabel}>
              <Text strong className="admin-log-section-title">{logTitle}</Text>
              <ol className="admin-log-list">
                {detail.logs.map((log) => (
                  <li className="admin-log-item" key={log.key ?? `${String(log.operation)}-${String(log.time)}`}>
                    <div className="admin-log-item-marker" aria-hidden="true" />
                    <Space orientation="vertical" size={4} className="admin-log-item-body">
                      <Text strong>{log.operation}</Text>
                      <Text type="secondary">{log.time}</Text>
                      <Text className="admin-log-remark">备注：{renderLogRemark(log.remark)}</Text>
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
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyLogsDescription} />
          )}
        </Space>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyDetailDescription} />
      )}
    </Drawer>
  );
}
