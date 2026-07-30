import { AuditStatus } from '@nuanyi/shared-kernel';
import { canUseAuditReviewPermission, type AdminPermissionSession } from '../shared/admin-permission-facade';
import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';
import type { AdminTabCountMap } from '../shared/admin-tabs';
import type {
  DisabilityCertificationAuditRow,
  DisabilityCertificationAuditStatus,
  DisabilityCertificationAuditStatusCountsDto,
  DisabilityCertificationAuditTabKey,
} from './disability-certification-audit-types';

export const DISABILITY_CERTIFICATION_AUDIT_SOURCE = 'api' as const;
export const DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X = 1180;

export const disabilityCertificationAuditTabs: Array<{ key: DisabilityCertificationAuditTabKey; label: string }> = [
  { key: 'pending', label: '待审核' },
  { key: 'all', label: '全部' },
  { key: 'approved', label: '已通过' },
  { key: 'rejected', label: '已驳回' },
];

export const disabilityCertificationCategoryFilterOptions: Array<{ label: string; value: string }> = [
  { label: '肢体残疾', value: '肢体残疾' },
  { label: '听力残疾', value: '听力残疾' },
  { label: '视力残疾', value: '视力残疾' },
];

export const disabilityCertificationLevelFilterOptions: Array<{ label: string; value: string }> = [
  { label: '一级', value: '一级' },
  { label: '二级', value: '二级' },
  { label: '三级', value: '三级' },
  { label: '四级', value: '四级' },
];

export const disabilityCertificationStatusLabelMap: Record<DisabilityCertificationAuditStatus, string> = {
  pending_review: '待审核',
  approved: '已通过',
  rejected: '已驳回',
};

export const disabilityCertificationStatusMetaMap: Record<DisabilityCertificationAuditStatus, AdminStatusBadgeMeta> = {
  pending_review: {
    label: disabilityCertificationStatusLabelMap.pending_review,
    tone: 'warning',
    description: '真实审核任务待平台处理。',
  },
  approved: {
    label: disabilityCertificationStatusLabelMap.approved,
    tone: 'success',
    description: '真实审核任务已通过。',
  },
  rejected: {
    label: disabilityCertificationStatusLabelMap.rejected,
    tone: 'danger',
    description: '真实审核任务已驳回。',
  },
};

export function isPendingDisabilityCertificationAuditStatus(status: DisabilityCertificationAuditStatus) {
  return status === 'pending_review';
}

export function canReviewDisabilityCertificationAudit(
  certification: Pick<DisabilityCertificationAuditRow, 'status'> | null | undefined,
  session?: AdminPermissionSession | null,
) {
  return (
    canUseAuditReviewPermission(session) &&
    !!certification &&
    isPendingDisabilityCertificationAuditStatus(certification.status)
  );
}

export function canSelectDisabilityCertificationForBatchApprove(
  certification: Pick<DisabilityCertificationAuditRow, 'key' | 'status'>,
  session?: AdminPermissionSession | null,
) {
  return canReviewDisabilityCertificationAudit(certification, session);
}

export function getDisabilityCertificationReviewActionState(
  certification: Pick<DisabilityCertificationAuditRow, 'key' | 'status'> | null | undefined,
  reviewingCertificationId: string | null,
  session?: AdminPermissionSession | null,
) {
  const isReviewing = !!certification && reviewingCertificationId === certification.key;

  return {
    disabled: !canReviewDisabilityCertificationAudit(certification, session) || isReviewing,
    loading: isReviewing,
  };
}

export function buildDisabilityCertificationAuditTabCounts(
  rows: DisabilityCertificationAuditRow[],
): AdminTabCountMap<DisabilityCertificationAuditTabKey> {
  return {
    all: rows.length,
    pending: rows.filter((row) => isPendingDisabilityCertificationAuditStatus(row.status)).length,
    approved: rows.filter((row) => row.status === 'approved').length,
    rejected: rows.filter((row) => row.status === 'rejected').length,
  };
}

export function mapStatusCountsForTabs(
  statusCounts: DisabilityCertificationAuditStatusCountsDto,
): AdminTabCountMap<DisabilityCertificationAuditTabKey> {
  return {
    all: statusCounts.total,
    pending: statusCounts[AuditStatus.PlatformPending],
    approved: statusCounts[AuditStatus.Approved],
    rejected: statusCounts[AuditStatus.Rejected],
  };
}
