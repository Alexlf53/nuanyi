import {
  ApplicationStatus,
  DeliveryLeadStatus,
  InterviewStatus,
} from '@nuanyi/shared-kernel';
import type {
  ApplicationLeadDto,
  ApplicationLeadFollowRecordDto,
  DeliveryStatus,
  LeadPoolDetail,
  LeadPoolInterviewStatus,
  LeadPoolRow,
  LeadPoolSource,
  LeadPoolStatus,
} from './lead-pool-contract';

export function toRow(detail: LeadPoolDetail): LeadPoolRow {
  return {
    key: detail.key,
    leadId: detail.leadId,
    applicationId: detail.applicationId,
    candidateName: detail.candidateName,
    maskedMobile: detail.maskedMobile,
    jobTitle: detail.jobTitle,
    companyName: detail.companyName,
    city: detail.city,
    leadStatus: detail.leadStatus,
    applicationStatus: detail.applicationStatus,
    interviewStatus: detail.interviewStatus,
    source: detail.source,
    appliedAt: detail.appliedAt,
    updatedAt: detail.updatedAt,
    statusEnteredAt: detail.statusEnteredAt,
    statusDurationHours: detail.statusDurationHours,
    statusDurationLabel: detail.statusDurationLabel,
    isResumeSlaOverdue: detail.isResumeSlaOverdue,
    currentStaff: detail.currentStaff,
    completionReason: detail.completionReason,
  };
}

function padDatePart(value: number) {
  return String(value).padStart(2, '0');
}

function formatBusinessDateTime(value?: string) {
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

  const normalized = value.replace('T', ' ').replace(/\.\d{3}Z$/, '').replace(/Z$/, '');
  const matched = normalized.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})(?::(\d{2}))?/);

  return matched ? `${matched[1]} ${matched[2]}:${matched[3] ?? '00'}` : value;
}

function toNonEmptyText(value: unknown, fallback = '-') {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function maskMobile(value?: string) {
  const digits = value?.replace(/\D/g, '') ?? '';

  if (digits.length === 11) {
    return `${digits.slice(0, 3)}****${digits.slice(7)}`;
  }

  if (value && /^\d{3,4}\*{4}\d{4}$/.test(value)) {
    return value;
  }

  return '未授权展示';
}

function toLeadStatus(value?: string): LeadPoolStatus {
  if (value === 'pending_assignment' || value === DeliveryLeadStatus.New) {
    return 'pending_assignment';
  }
  if (value === 'pending_follow' || value === DeliveryLeadStatus.PendingFollow) {
    return 'pending_follow';
  }
  if (
    value === 'following' ||
    value === 'contacted' ||
    value === DeliveryLeadStatus.ContactedUser ||
    value === DeliveryLeadStatus.WaitingCompany ||
    value === DeliveryLeadStatus.CompanyTimeout ||
    value === DeliveryLeadStatus.CompanyUrged ||
    value === DeliveryLeadStatus.NextFollowScheduled
  ) {
    return 'following';
  }
  if (value === 'completed' || value === 'done' || value === DeliveryLeadStatus.Done) {
    return 'completed';
  }

  return 'pending_assignment';
}

function toApplicationStatus(value?: string): DeliveryStatus {
  if (Object.values(ApplicationStatus).some((status) => status === value)) {
    return value as DeliveryStatus;
  }

  if (value === 'delivered') {
    return ApplicationStatus.Submitted;
  }
  if (value === 'matched') {
    return ApplicationStatus.SuitablePendingInvite;
  }
  if (value === 'not_matched') {
    return ApplicationStatus.NotSuitable;
  }

  return ApplicationStatus.Submitted;
}

function toInterviewStatus(value?: string): LeadPoolInterviewStatus | undefined {
  if (Object.values(InterviewStatus).some((status) => status === value)) {
    return value as LeadPoolInterviewStatus;
  }

  return undefined;
}

function toLeadSource(value?: string): LeadPoolSource {
  if (
    value === 'candidate_apply' ||
    value === 'enterprise_invite' ||
    value === 'miniapp_delivery' ||
    value === 'platform_record' ||
    value === 'operation_recommend'
  ) {
    return value;
  }

  return 'candidate_apply';
}

function getStringArray(value?: string[]) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function toContactTargetLabel(value?: string) {
  if (value === 'enterprise') {
    return '公司';
  }

  if (value === 'candidate') {
    return '求职者';
  }

  return toNonEmptyText(value);
}

function toContactResultLabel(value?: string) {
  if (value === 'follow_recorded') {
    return '已记录';
  }

  return toNonEmptyText(value, '已记录');
}

function toFollowRemark(record: ApplicationLeadFollowRecordDto) {
  const parts = [
    toNonEmptyText(record.remark ?? record.note),
    record.nextFollowAt ? `下次跟进：${formatBusinessDateTime(record.nextFollowAt)}` : '',
    record.demandTags?.length ? `需求标签：${record.demandTags.join('、')}` : '',
  ].filter(Boolean);

  return parts.join('；');
}

function mapFollowRecords(records?: ApplicationLeadFollowRecordDto[]) {
  return (records ?? []).map((record) => ({
    time: formatBusinessDateTime(record.time ?? record.createdAt),
    operator: toNonEmptyText(record.operator ?? record.operatorId, '系统'),
    target: toContactTargetLabel(record.target ?? record.contactTarget),
    result: toContactResultLabel(record.result ?? record.contactResult),
    remark: toFollowRemark(record),
  }));
}

function parseBusinessTime(value?: string) {
  if (!value || value === '-') {
    return undefined;
  }

  const timestamp = new Date(value.replace(' ', 'T')).getTime();

  return Number.isNaN(timestamp) ? undefined : timestamp;
}

function getStatusDurationHours(statusEnteredAt: string, fallbackUpdatedAt: string, explicitHours?: number) {
  if (typeof explicitHours === 'number' && Number.isFinite(explicitHours)) {
    return Math.max(0, explicitHours);
  }

  const start = parseBusinessTime(statusEnteredAt) ?? parseBusinessTime(fallbackUpdatedAt);
  if (!start) {
    return 0;
  }

  return Math.max(0, Math.floor((Date.now() - start) / 36_000) / 100);
}

function formatDurationLabel(hours: number) {
  if (hours < 1) {
    return hours <= 0 ? '刚刚' : `${Math.max(1, Math.round(hours * 60))} 分钟`;
  }

  if (hours < 24) {
    return `${Math.floor(hours)} 小时`;
  }

  const days = Math.floor(hours / 24);
  const restHours = Math.floor(hours % 24);

  return restHours > 0 ? `${days} 天 ${restHours} 小时` : `${days} 天`;
}

export function isResumeMatchingSlaOverdue(applicationStatus: DeliveryStatus, statusDurationHours: number) {
  return (
    (applicationStatus === ApplicationStatus.Submitted || applicationStatus === ApplicationStatus.Viewed) &&
    statusDurationHours > 48
  );
}

export function mapApplicationLeadForDisplay(lead: ApplicationLeadDto): LeadPoolDetail {
  const candidate = lead.candidate ?? {};
  const job = lead.job ?? {};
  const appliedAt = formatBusinessDateTime(lead.appliedAt ?? lead.createdAt);
  const updatedAt = formatBusinessDateTime(lead.latestUpdatedAt ?? lead.updatedAt ?? lead.appliedAt ?? lead.createdAt);
  const statusEnteredAt = formatBusinessDateTime(lead.statusEnteredAt ?? lead.statusStartedAt ?? lead.latestUpdatedAt ?? lead.updatedAt ?? lead.appliedAt ?? lead.createdAt);
  const applicationStatus = toApplicationStatus(lead.applicationStatus ?? lead.deliveryStatus);
  const statusDurationHours = getStatusDurationHours(
    statusEnteredAt,
    updatedAt,
    typeof lead.statusDurationDays === 'number' ? lead.statusDurationDays * 24 : lead.statusDurationHours,
  );
  const resumeSummary = lead.resumeSummary ?? {};

  return {
    key: lead.leadId,
    leadId: lead.leadId,
    applicationId: lead.applicationId,
    candidateName: toNonEmptyText(lead.candidateName ?? candidate.name, '未命名求职者'),
    maskedMobile: maskMobile(
      lead.mobileMasked ??
      lead.maskedMobile ??
      candidate.mobileMasked ??
      candidate.maskedMobile ??
      lead.mobile ??
      lead.phone ??
      candidate.mobile,
    ),
    jobTitle: toNonEmptyText(lead.jobTitle ?? job.title, '未命名职位'),
    companyName: toNonEmptyText(lead.companyName ?? lead.company?.companyName ?? lead.company?.name, '未命名公司'),
    city: toNonEmptyText(lead.city ?? candidate.expectedCity),
    leadStatus: toLeadStatus(lead.leadStatus),
    applicationStatus,
    interviewStatus: toInterviewStatus(lead.interviewStatus),
    source: toLeadSource(lead.source),
    appliedAt,
    updatedAt,
    statusEnteredAt,
    statusDurationHours,
    statusDurationLabel: toNonEmptyText(lead.statusDurationLabel, formatDurationLabel(statusDurationHours)),
    isResumeSlaOverdue: isResumeMatchingSlaOverdue(applicationStatus, statusDurationHours),
    currentStaff: toNonEmptyText(lead.currentStaff ?? lead.assignedTo ?? lead.assignedStaffName, '待分配'),
    completionReason: lead.completionReason,
    latestInterview: lead.latestInterview
      ? {
          ...lead.latestInterview,
          interviewTime: formatBusinessDateTime(lead.latestInterview.interviewTime),
        }
      : undefined,
    resumeSummary: {
      education: toNonEmptyText(resumeSummary.education ?? candidate.education),
      experience: toNonEmptyText(resumeSummary.experience ?? candidate.experience),
      expectedCity: toNonEmptyText(resumeSummary.expectedCity ?? candidate.expectedCity ?? lead.city),
      expectedRole: toNonEmptyText(resumeSummary.expectedRole ?? candidate.expectedRole),
      accessibilityNeeds: getStringArray(resumeSummary.accessibilityNeeds ?? candidate.accessibilityNeeds),
      completeness: toNonEmptyText(resumeSummary.completeness ?? candidate.resumeCompleteness),
      attachmentResume: '附件简历需具备简历查看权限后访问',
    },
    deliveryRecord: lead.deliveryRecord ?? lead.deliveryRecords ?? [],
    jobInfo: {
      salary: toNonEmptyText(job.salary),
      address: toNonEmptyText(job.address),
      accessibilityTags: getStringArray(job.accessibilityTags),
    },
    followRecords: mapFollowRecords(lead.followUpRecords ?? lead.followRecords),
    operationLogs: lead.operationLogs ?? [],
  };
}
