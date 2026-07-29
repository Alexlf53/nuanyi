'use client';

import { leadPoolActionMatrix } from './lead-pool-api';
import type { LeadPoolDetail, LeadPoolRow } from './lead-pool-api';
import {
  AdminTableActionButton,
  AdminTableActionRow,
} from '../shared/admin-table-action-row';
import {
  canUseLeadActionPermission,
  type AdminPermissionSession,
} from '../shared/admin-permission-facade';

type LeadPoolActionRendererProps = {
  context?: 'table' | 'detail';
  row: LeadPoolRow | LeadPoolDetail;
  isSubmitting: boolean;
  onView: (row: LeadPoolRow | LeadPoolDetail) => void;
  onAssign: (row: LeadPoolRow | LeadPoolDetail) => void;
  onUnifiedFollowup: (row: LeadPoolRow | LeadPoolDetail) => void;
  onComplete: (row: LeadPoolRow | LeadPoolDetail) => void;
  permissionSession?: AdminPermissionSession | null;
};

export function LeadPoolActionRenderer({
  context = 'table',
  row,
  isSubmitting,
  onView,
  onAssign,
  onUnifiedFollowup,
  onComplete,
  permissionSession,
}: LeadPoolActionRendererProps) {
  const visibleActions = leadPoolActionMatrix[row.leadStatus].filter((action) =>
    canUseLeadActionPermission(action, permissionSession),
  );

  return (
    <AdminTableActionRow>
      {visibleActions.map((action) => {
        if (action === 'view') {
          if (context === 'detail') {
            return null;
          }

          return (
            <AdminTableActionButton
              key="view"
              onClick={() => onView(row)}
            >
              查看
            </AdminTableActionButton>
          );
        }

        if (action === 'assign' || action === 'reassign') {
          return (
            <AdminTableActionButton
              key={action}
              disabled={isSubmitting}
              onClick={() => onAssign(row)}
            >
              跟进
            </AdminTableActionButton>
          );
        }

        if (action === 'unifiedFollowup') {
          return (
            <AdminTableActionButton
              key="unified-followup"
              disabled={isSubmitting}
              onClick={() => onUnifiedFollowup(row)}
            >
              跟进
            </AdminTableActionButton>
          );
        }

        return (
          <AdminTableActionButton
            key="complete"
            danger
            disabled={isSubmitting}
            onClick={() => onComplete(row)}
          >
            完单
          </AdminTableActionButton>
        );
      })}
    </AdminTableActionRow>
  );
}
