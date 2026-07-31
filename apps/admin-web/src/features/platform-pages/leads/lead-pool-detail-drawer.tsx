'use client';

import type { EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';
import { Drawer, Tabs } from 'antd';
import { AdminCardLoadingSkeleton } from '../shared/admin-loading-state';
import { AdminErrorToast } from '../../admin-error-toast';
import type { LeadPoolDetail } from './lead-pool-api';
import { LeadPoolProcessingRecordsPanel } from './lead-pool-detail-panel';
import { LeadPoolResumePanel } from './lead-pool-resume-panel';

type LeadPoolDetailDrawerProps = {
  detail: LeadPoolDetail | null;
  isOpen: boolean;
  isLoading: boolean;
  readError?: string | null;
  resume: EnterprisePublicTalentResumeDto | null;
  isResumeLoading: boolean;
  resumeReadError?: string | null;
  activeTab: 'resume' | 'records';
  onActiveTabChange: (key: 'resume' | 'records') => void;
  onClose: () => void;
};

export function LeadPoolDetailDrawer({
  detail,
  isOpen,
  isLoading,
  readError,
  resume,
  isResumeLoading,
  resumeReadError,
  activeTab,
  onActiveTabChange,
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
      <Tabs
        activeKey={activeTab}
        items={[
          {
            key: 'resume',
            label: '简历详情',
            children: isResumeLoading ? (
              <AdminCardLoadingSkeleton title="正在加载简历详情" description="简历读取完成后自动展示。" rows={6} />
            ) : resumeReadError ? (
              <AdminErrorToast content={resumeReadError} />
            ) : resume ? <LeadPoolResumePanel resume={resume} /> : null,
          },
          {
            key: 'records',
            label: '处理记录',
            children: isLoading ? (
              <AdminCardLoadingSkeleton title="正在加载处理记录" description="处理记录读取完成后自动展示。" rows={6} />
            ) : readError ? (
              <AdminErrorToast content={readError} />
            ) : detail ? <LeadPoolProcessingRecordsPanel detail={detail} /> : null,
          },
        ]}
        onChange={(key) => onActiveTabChange(key as 'resume' | 'records')}
      />
    </Drawer>
  );
}
