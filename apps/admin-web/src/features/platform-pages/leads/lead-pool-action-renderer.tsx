'use client';

import { leadPoolActionMatrix } from './lead-pool-api';
import type { LeadPoolDetail, LeadPoolRow } from './lead-pool-api';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import {
  canUseLeadActionPermission,
  type AdminPermissionSession,
} from '../shared/admin-permission-facade';

type LeadPoolActionRendererProps = {
  row: LeadPoolRow | LeadPoolDetail;
  isSubmitting: boolean;
  onView: (row: LeadPoolRow | LeadPoolDetail) => void;
  onAssign: (row: LeadPoolRow | LeadPoolDetail) => void;
  onFollowup: (row: LeadPoolRow | LeadPoolDetail) => void;
  onComplete: (row: LeadPoolRow | LeadPoolDetail) => void;
  onOverrideStatus: (row: LeadPoolRow | LeadPoolDetail) => void;
  permissionSession?: AdminPermissionSession | null;
};

export function LeadPoolActionRenderer({
  row,
  isSubmitting,
  onView,
  onAssign,
  onFollowup,
  onComplete,
  onOverrideStatus,
  permissionSession,
}: LeadPoolActionRendererProps) {
  const visibleActions = leadPoolActionMatrix[row.leadStatus].filter((action) =>
    canUseLeadActionPermission(action, permissionSession),
  );

  return (
    <AdminTableActionRow>
      {visibleActions.map((action) => {
        if (action === 'view') {
          return (
            <AdminTableActionButton key="view" onClick={() => onView(row)}>
              查看详情
            </AdminTableActionButton>
          );
        }

        if (action === 'assign' || action === 'reassign') {
          return [
            <AdminTableActionButton key={action} disabled={isSubmitting} onClick={() => onAssign(row)}>
              {action === 'assign' ? '分配跟进人' : '重新分配'}
            </AdminTableActionButton>,
            <AdminTableActionButton key="override-status" disabled={isSubmitting} onClick={() => onOverrideStatus(row)}>
              代录状态
            </AdminTableActionButton>,
          ];
        }

        if (action === 'followup') {
          return (
            <>
              <AdminTableActionButton key="followup" disabled={isSubmitting} onClick={() => onFollowup(row)}>
                {row.leadStatus === 'following' ? '记录跟进' : '开始跟进'}
              </AdminTableActionButton>
              <AdminTableActionButton key="override-status" disabled={isSubmitting} onClick={() => onOverrideStatus(row)}>
                代录状态
              </AdminTableActionButton>
            </>
          );
        }

        return [
          <AdminTableActionButton key="complete" danger disabled={isSubmitting} onClick={() => onComplete(row)}>
            标记完单
          </AdminTableActionButton>,
          <AdminTableActionButton key="override-status" disabled={isSubmitting} onClick={() => onOverrideStatus(row)}>
            代录状态
          </AdminTableActionButton>,
        ];
      })}
    </AdminTableActionRow>
  );
}
