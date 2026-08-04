import { AuditStatus } from '@nuanyi/shared-kernel';
import { formatAdminDateTime } from '../shared/admin-date-time';
import type { ReviewLogDrawerDetail } from '../shared/review-log-drawer';
import { disabilityCertificationStatusLabelMap } from './disability-certification-audit-policy';
import type {
  DisabilityCertificationAuditDetail,
  DisabilityCertificationAuditDetailDto,
  DisabilityCertificationAuditLogsDto,
  DisabilityCertificationAuditStatusHistoryDto,
  DisabilityCertificationAuditListItemDto,
  DisabilityCertificationAuditReviewAction,
  DisabilityCertificationAuditRow,
  DisabilityCertificationAuditStatus,
  DisabilityCertificationAuditTabKey,
  SharedDisabilityCertificationAuditStatus,
} from './disability-certification-audit-types';

export function toAuditStatus(
  status: SharedDisabilityCertificationAuditStatus | string,
): DisabilityCertificationAuditStatus {
  if (status === AuditStatus.PlatformPending || status === 'pending_review') {
    return 'pending_review';
  }

  if (status === AuditStatus.Approved || status === 'approved') {
    return 'approved';
  }

  if (status === AuditStatus.Rejected || status === 'rejected') {
    return 'rejected';
  }

  return 'pending_review';
}

export function toApiStatus(tab?: DisabilityCertificationAuditTabKey) {
  if (tab === 'pending') {
    return AuditStatus.PlatformPending;
  }

  if (tab === 'approved') {
    return AuditStatus.Approved;
  }

  if (tab === 'rejected') {
    return AuditStatus.Rejected;
  }

  return null;
}

export function toSharedReviewResult(action: DisabilityCertificationAuditReviewAction) {
  return action === 'approve' ? 'approved' : 'rejected';
}

export function toRow(detail: DisabilityCertificationAuditDetail): DisabilityCertificationAuditRow {
  const {
    key,
    applicantName,
    maskedMobile,
    maskedCertificateNumber,
    disabilityCategory,
    disabilityLevel,
    certificateValidUntil,
    submittedAt,
    status,
    reviewRemark,
  } = detail;

  return {
    key,
    applicantName,
    maskedMobile,
    maskedCertificateNumber,
    disabilityCategory,
    disabilityLevel,
    certificateValidUntil,
    submittedAt,
    status,
    reviewRemark,
  };
}

export function mapListItemForDisplay(task: DisabilityCertificationAuditListItemDto): DisabilityCertificationAuditRow {
  return {
    key: task.auditTaskId,
    applicantName: task.applicant.realName ?? task.applicant.name,
    maskedMobile: task.applicant.mobileMasked,
    maskedCertificateNumber: task.certificateNumberMasked,
    disabilityCategory: task.disabilityType,
    disabilityLevel: task.disabilityLevel ?? '-',
    certificateValidUntil: '-',
    submittedAt: formatAdminDateTime(task.submittedAt),
    status: toAuditStatus(task.status),
    reviewRemark: task.rejectReason ?? task.riskResult ?? '-',
  };
}

export function mapDetailForDisplay(task: DisabilityCertificationAuditDetailDto): DisabilityCertificationAuditDetail {
  const row = mapListItemForDisplay(task);
  const firstMaterial = task.materials[0];
  const identityMaterial = task.materials[1];

  return {
    ...row,
    applicantId: task.userId,
    mobile: task.applicant.mobile ?? task.applicant.mobileMasked,
    certificateIssuedAt: task.certificateValidFrom ?? '-',
    certificateValidUntil: task.certificateValidTo ?? row.certificateValidUntil,
    certificateFileId: firstMaterial?.fileId,
    identityProofFileId: identityMaterial?.fileId,
  };
}

export function mapLogDetailForDisplay(
  auditTaskId: string,
  detail: DisabilityCertificationAuditLogsDto,
  query: { page: number; pageSize: number },
  statusHistory: DisabilityCertificationAuditStatusHistoryDto[] = [],
): ReviewLogDrawerDetail {
  const logItems = detail.logs.map((log) => ({
    key: log.logId,
    operation: log.operation,
    time: formatAdminDateTime(log.createdAt),
    remark: log.remark || '-',
  }));
  const historyItems = statusHistory.map((history) => ({
    key: `history-${history.historyId}`,
    operation: `状态变更：${disabilityCertificationStatusLabelMap[toAuditStatus(history.toStatus)]}`,
    time: formatAdminDateTime(history.createdAt),
    remark: history.remark || '-',
  }));

  return {
    profileFields: [
      { key: 'applicantName', label: '姓名', value: detail.applicant.realName ?? detail.applicant.name },
      { key: 'mobile', label: '手机号', value: detail.applicant.mobile ?? detail.applicant.mobileMasked },
      { key: 'auditTaskId', label: '审核任务', value: auditTaskId, wide: true },
    ],
    logs: [...logItems, ...historyItems],
    pagination: {
      page: detail.pagination.page ?? query.page,
      pageSize: detail.pagination.pageSize ?? query.pageSize,
      total: detail.pagination.totalItems ?? detail.logs.length + statusHistory.length,
    },
  };
}
