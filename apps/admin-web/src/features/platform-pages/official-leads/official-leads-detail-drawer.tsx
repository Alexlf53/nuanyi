'use client';

import { Drawer, Empty } from 'antd';
import type { ReactNode } from 'react';
import type { CompanyOnboardingOfficialLeadDetail, DisabilityRegistrationOfficialLeadDetail } from './official-leads-contract';

type OfficialLeadDetail = CompanyOnboardingOfficialLeadDetail | DisabilityRegistrationOfficialLeadDetail;

type OfficialLeadsDetailDrawerProps = {
  detail: OfficialLeadDetail | null;
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function OfficialLeadsDetailDrawer({
  detail,
  isOpen,
  isLoading,
  onClose,
  children,
}: OfficialLeadsDetailDrawerProps) {
  return (
    <Drawer
      title="官网线索详情"
      open={isOpen}
      size="large"
      rootClassName="admin-lead-detail-drawer"
      onClose={onClose}
    >
      {isLoading ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="正在加载线索详情" />
      ) : detail ? (
        children
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请选择线索查看详情" />
      )}
    </Drawer>
  );
}
