import { AuditStatus } from '@nuanyi/shared-kernel';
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

function padDatePart(value: number) {
  return String(value).padStart(2, '0');
}

export function formatBusinessDateTime(value?: string | null) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return [
      date.getFullYear(),
      padDatePart(date.getMonth() + 1),
      padDatePart(date.getDate()),
    ].join('-') + ` ${[
      padDatePart(date.getHours()),
      padDatePart(date.getMinutes()),
      padDatePart(date.getSeconds()),
    ].join(':')}`;
  }

  return value.replace('T', ' ').replace(/\.\d{3}Z$/, '').replace(/Z$/, '');
}

function formatFileSize(value?: number) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return undefined;
  }

  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }

  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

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
    submittedAt: formatBusinessDateTime(task.submittedAt),
    status: toAuditStatus(task.status),
    reviewRemark: task.rejectReason ?? task.riskResult ?? '-',
  };
}

export function mapDetailForDisplay(task: DisabilityCertificationAuditDetailDto): DisabilityCertificationAuditDetail {
  const row = mapListItemForDisplay(task);
  const firstMaterial = task.materials[0];
  const identityMaterial = task.materials[1];
  const latestHistoryRemark = task.statusHistory.at(-1)?.remark ?? task.rejectReason ?? '-';

  return {
    ...row,
    applicantId: task.userId,
    certificateIssuedAt: task.certificateValidFrom ?? '-',
    certificateValidUntil: task.certificateValidTo ?? row.certificateValidUntil,
    materialId: firstMaterial?.materialId,
    materialFileName: firstMaterial?.fileName ?? '材料信息待同步',
    materialMimeType: firstMaterial?.mimeType,
    materialFileSizeText: formatFileSize(firstMaterial?.fileSize),
    materialUploadedAt: firstMaterial?.uploadedAt ? formatBusinessDateTime(firstMaterial.uploadedAt) : undefined,
    materialAccessStatus: firstMaterial?.materialId ? 'available' : 'pending_api',
    identityProofMaterialId: identityMaterial?.materialId,
    identityProofFileName: identityMaterial?.fileName ?? '身份材料待同步',
    identityProofMimeType: identityMaterial?.mimeType,
    identityProofFileSizeText: formatFileSize(identityMaterial?.fileSize),
    identityProofUploadedAt: identityMaterial?.uploadedAt ? formatBusinessDateTime(identityMaterial.uploadedAt) : undefined,
    identityProofAccessStatus: identityMaterial?.materialId ? 'available' : 'pending_api',
    submittedChannel: '小程序自助提交',
    reviewRemark: latestHistoryRemark,
    certificationNote: task.materials.length ? '材料摘要已同步，可通过安全入口查看。' : '材料摘要待同步，安全预览待接入。',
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
    time: formatBusinessDateTime(log.createdAt),
    remark: log.remark || '-',
  }));
  const historyItems = statusHistory.map((history) => ({
    key: `history-${history.historyId}`,
    operation: `状态变更：${disabilityCertificationStatusLabelMap[toAuditStatus(history.toStatus)]}`,
    time: formatBusinessDateTime(history.createdAt),
    remark: history.remark || '-',
  }));

  return {
    profileFields: [
      { key: 'applicantName', label: '姓名', value: detail.applicant.realName ?? detail.applicant.name },
      { key: 'maskedMobile', label: '手机号', value: detail.applicant.mobileMasked },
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
