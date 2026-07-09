'use client';

import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { officialLeadActionMatrix } from './official-leads-meta';
import type {
  CompanyOnboardingOfficialLeadDetail,
  CompanyOnboardingOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail,
  DisabilityRegistrationOfficialLeadRow,
} from './official-leads-contract';

type OfficialLeadRow =
  | CompanyOnboardingOfficialLeadRow
  | CompanyOnboardingOfficialLeadDetail
  | DisabilityRegistrationOfficialLeadRow
  | DisabilityRegistrationOfficialLeadDetail;

type OfficialLeadsActionRowProps = {
  row: OfficialLeadRow;
  isSubmitting: boolean;
  onView: (row: OfficialLeadRow) => void;
  onAssign: (row: OfficialLeadRow) => void;
  onFollowup: (row: OfficialLeadRow) => void;
  onComplete: (row: OfficialLeadRow) => void;
};

export function OfficialLeadsActionRow({
  row,
  isSubmitting,
  onView,
  onAssign,
  onFollowup,
  onComplete,
}: OfficialLeadsActionRowProps) {
  return (
    <AdminTableActionRow>
      {officialLeadActionMatrix[row.leadStatus].map((action) => {
        if (action === 'view') {
          return <AdminTableActionButton key="view" onClick={() => onView(row)}>查看详情</AdminTableActionButton>;
        }
        if (action === 'assign' || action === 'reassign') {
          return (
            <AdminTableActionButton key={action} disabled={isSubmitting} onClick={() => onAssign(row)}>
              {action === 'assign' ? '分配跟进人' : '重新分配'}
            </AdminTableActionButton>
          );
        }
        if (action === 'followup') {
          return (
            <AdminTableActionButton key="followup" disabled={isSubmitting} onClick={() => onFollowup(row)}>
              {row.leadStatus === 'following' ? '记录跟进' : '开始跟进'}
            </AdminTableActionButton>
          );
        }
        return (
          <AdminTableActionButton key="complete" danger disabled={isSubmitting} onClick={() => onComplete(row)}>
            标记完单
          </AdminTableActionButton>
        );
      })}
    </AdminTableActionRow>
  );
}
