'use client';

import { Drawer, Empty } from 'antd';
import { AdminCardLoadingSkeleton } from '../shared/admin-loading-state';
import { AdminErrorToast } from '../../admin-error-toast';
import type { LeadPoolDetail } from './lead-pool-api';
import { LeadPoolDetailPanel } from './lead-pool-detail-panel';

type LeadPoolDetailDrawerProps = {
  detail: LeadPoolDetail | null;
  isOpen: boolean;
  isLoading: boolean;
  readError?: string | null;
  onClose: () => void;
};

export function LeadPoolDetailDrawer({
  detail,
  isOpen,
  isLoading,
  readError,
  onClose,
}: LeadPoolDetailDrawerProps) {
  return (
    <Drawer
      title="线索详情"
      open={isOpen}
      size="large"
      rootClassName="admin-lead-detail-drawer"
      onClose={onClose}
    >
      {isLoading ? (
        <AdminCardLoadingSkeleton
          title="正在加载线索详情"
          description="详情内容读取完成后会自动展示，不会覆盖当前抽屉结构。"
          rows={6}
        />
      ) : readError ? (
        <AdminErrorToast content={readError} />
      ) : detail ? (
        <LeadPoolDetailPanel detail={detail} />
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请选择线索查看详情" />
      )}
    </Drawer>
  );
}
