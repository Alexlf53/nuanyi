'use client';

import { EyeOutlined } from '@ant-design/icons';
import { Button, Space } from 'antd';
import { leadPoolActionMatrix } from './lead-pool-api';
import type { LeadPoolDetail, LeadPoolRow } from './lead-pool-api';

type LeadPoolActionRendererProps = {
  row: LeadPoolRow | LeadPoolDetail;
  isSubmitting: boolean;
  onView: (row: LeadPoolRow | LeadPoolDetail) => void;
  onAssign: (row: LeadPoolRow | LeadPoolDetail) => void;
  onFollowup: (row: LeadPoolRow | LeadPoolDetail) => void;
  onComplete: (row: LeadPoolRow | LeadPoolDetail) => void;
};

export function LeadPoolActionRenderer({
  row,
  isSubmitting,
  onView,
  onAssign,
  onFollowup,
  onComplete,
}: LeadPoolActionRendererProps) {
  return (
    <Space size={8} className="admin-table-action-row">
      {leadPoolActionMatrix[row.leadStatus].map((action) => {
        if (action === 'view') {
          return (
            <Button key="view" type="link" icon={<EyeOutlined />} onClick={() => onView(row)}>
              查看
            </Button>
          );
        }

        if (action === 'assign' || action === 'reassign') {
          return (
            <Button key={action} type="link" disabled={isSubmitting} onClick={() => onAssign(row)}>
              {action === 'assign' ? '分配' : '再次分配'}
            </Button>
          );
        }

        if (action === 'followup') {
          return (
            <Button key="followup" type="link" disabled={isSubmitting} onClick={() => onFollowup(row)}>
              {row.leadStatus === 'following' ? '继续跟进' : '跟进'}
            </Button>
          );
        }

        return (
          <Button key="complete" type="link" disabled={isSubmitting} onClick={() => onComplete(row)}>
            完单
          </Button>
        );
      })}
    </Space>
  );
}
