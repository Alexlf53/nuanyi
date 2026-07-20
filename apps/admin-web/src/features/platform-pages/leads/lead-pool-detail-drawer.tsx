'use client';

import { Alert, Button, Drawer, Empty, Space } from 'antd';
import type { ReactNode } from 'react';
import { AdminCardLoadingSkeleton } from '../shared/admin-loading-state';
import type { LeadPoolDetail } from './lead-pool-api';
import { LeadPoolDetailPanel } from './lead-pool-detail-panel';

type LeadPoolDetailDrawerProps = {
  detail: LeadPoolDetail | null;
  isOpen: boolean;
  isLoading: boolean;
  readError?: string | null;
  footerActions?: ReactNode;
  onClose: () => void;
  onRetry?: () => void;
};

export function LeadPoolDetailDrawer({
  detail,
  isOpen,
  isLoading,
  readError,
  footerActions,
  onClose,
  onRetry,
}: LeadPoolDetailDrawerProps) {
  return (
    <Drawer
      title="线索详情"
      open={isOpen}
      size="large"
      rootClassName="admin-lead-detail-drawer"
      onClose={onClose}
      footer={
        <Space className="admin-detail-footer">
          {footerActions}
        </Space>
      }
    >
      {isLoading ? (
        <AdminCardLoadingSkeleton
          title="正在加载线索详情"
          description="详情内容读取完成后会自动展示，不会覆盖当前抽屉结构。"
          rows={6}
        />
      ) : readError ? (
        <Alert
          message={readError}
          type="error"
          showIcon
          action={onRetry ? <Button size="small" onClick={onRetry}>重试</Button> : undefined}
        />
      ) : detail ? (
        <LeadPoolDetailPanel detail={detail} />
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请选择线索查看详情" />
      )}
    </Drawer>
  );
}
