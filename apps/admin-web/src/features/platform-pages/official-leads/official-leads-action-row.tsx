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
          return (
            <AdminTableActionButton className="admin-lead-action-button" key="view" type="default" onClick={() => onView(row)}>
              查看
            </AdminTableActionButton>
          );
        }
        if (action === 'assign' || action === 'reassign') {
          return (
            <AdminTableActionButton className="admin-lead-action-button" key={action} disabled={isSubmitting} type="primary" onClick={() => onAssign(row)}>
              跟进
            </AdminTableActionButton>
          );
        }
        if (action === 'followup') {
          return (
            <AdminTableActionButton className="admin-lead-action-button" key="followup" disabled={isSubmitting} type="primary" onClick={() => onFollowup(row)}>
              跟进
            </AdminTableActionButton>
          );
        }
        return (
          <AdminTableActionButton className="admin-lead-action-button" key="complete" danger disabled={isSubmitting} type="primary" onClick={() => onComplete(row)}>
            完单
          </AdminTableActionButton>
        );
      })}
    </AdminTableActionRow>
  );
}
