import {
  ApplicationStatus,
  DeliveryLeadStatus,
  InterviewStatus,
  type LeadFollowRecordDto,
} from '@nuanyi/shared-kernel';
import { formatAdminDateTime } from '../shared/admin-date-time';
import type {
  ApplicationLeadDto,
  DeliveryStatus,
  LeadPoolDetail,
  LeadPoolInterviewStatus,
  LeadPoolRow,
  LeadPoolSource,
  LeadPoolStatus,
} from './lead-pool-contract';
import { LeadPoolApiError } from './lead-pool-policy';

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

function toLeadStatus(value: DeliveryLeadStatus): LeadPoolStatus {
  switch (value) {
    case DeliveryLeadStatus.PendingAssignment:
    case DeliveryLeadStatus.New:
      return 'pending_assignment';
    case DeliveryLeadStatus.PendingFollow:
      return 'pending_follow';
    case DeliveryLeadStatus.Following:
    case DeliveryLeadStatus.ContactedUser:
    case DeliveryLeadStatus.UserUnreachable:
    case DeliveryLeadStatus.UserConfirmedNeed:
    case DeliveryLeadStatus.UserNotLooking:
    case DeliveryLeadStatus.WaitingCompany:
    case DeliveryLeadStatus.CompanyTimeout:
    case DeliveryLeadStatus.InviteTimeout:
    case DeliveryLeadStatus.CompanyUrged:
    case DeliveryLeadStatus.CompanyFeedbackReceived:
    case DeliveryLeadStatus.StatusOverridden:
    case DeliveryLeadStatus.NextFollowScheduled:
    case DeliveryLeadStatus.RiskFlagged:
      return 'following';
    case DeliveryLeadStatus.Completed:
    case DeliveryLeadStatus.Done:
      return 'completed';
  }

  throw new LeadPoolApiError(`接口返回未知线索状态：${value}`, 502);
}

function toApplicationStatus(value: ApplicationStatus): DeliveryStatus {
  if (!Object.values(ApplicationStatus).includes(value)) {
    throw new LeadPoolApiError(`接口返回未知投递状态：${value}`, 502);
  }

  return value;
}

function toInterviewStatus(value?: InterviewStatus): LeadPoolInterviewStatus | undefined {
  if (Object.values(InterviewStatus).some((status) => status === value)) {
    return value;
  }

  if (value !== undefined) {
    throw new LeadPoolApiError(`接口返回未知面试状态：${value}`, 502);
  }
}

function toLeadSource(value: LeadPoolSource): LeadPoolSource {
  if (value === 'candidate_apply' || value === 'enterprise_invite') {
    return value;
  }

  throw new LeadPoolApiError(`接口返回未知线索来源：${value}`, 502);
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

function toFollowRemark(record: LeadFollowRecordDto) {
  const parts = [
    toNonEmptyText(record.note),
    record.nextFollowAt ? `下次跟进：${formatAdminDateTime(record.nextFollowAt)}` : '',
    record.demandTags?.length ? `需求标签：${record.demandTags.join('、')}` : '',
  ].filter(Boolean);

  return parts.join('；');
}

export function mapFollowRecords(records?: LeadFollowRecordDto[]) {
  return (records ?? []).map((record) => ({
    time: formatAdminDateTime(record.createdAt),
    operator: record.operatorName,
    target: toContactTargetLabel(record.contactTarget),
    result: toContactResultLabel(record.contactResult),
    remark: toFollowRemark(record),
  }));
}

function parseBusinessTime(value?: string) {
  if (!value || value === '-') {
    return undefined;
  }

  const timestamp = new Date(`${value.replace(' ', 'T')}+08:00`).getTime();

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
  const candidate = lead.candidate;
  const job = lead.job;
  const appliedAt = formatAdminDateTime(lead.createdAt);
  const updatedAt = formatAdminDateTime(lead.latestUpdatedAt);
  const statusEnteredAt = formatAdminDateTime(lead.statusStartedAt);
  const applicationStatus = toApplicationStatus(lead.applicationStatus);
  const statusDurationHours = getStatusDurationHours(
    statusEnteredAt,
    updatedAt,
    lead.statusDurationDays * 24,
  );
  const resumeSummary = lead.resumeSummary;

  return {
    key: lead.leadId,
    leadId: lead.leadId,
    applicationId: lead.applicationId,
    candidateName: toNonEmptyText(candidate.name, '未命名求职者'),
    maskedMobile: maskMobile(candidate.mobileMasked),
    jobTitle: toNonEmptyText(job.title, '未命名职位'),
    companyName: toNonEmptyText(lead.company.companyName, '未命名公司'),
    city: '-',
    leadStatus: toLeadStatus(lead.leadStatus),
    applicationStatus,
    interviewStatus: toInterviewStatus(lead.latestInterview?.status),
    source: toLeadSource(lead.source),
    appliedAt,
    updatedAt,
    statusEnteredAt,
    statusDurationHours,
    statusDurationLabel: formatDurationLabel(statusDurationHours),
    isResumeSlaOverdue: isResumeMatchingSlaOverdue(applicationStatus, statusDurationHours),
    currentStaff: toNonEmptyText(lead.assignedTo, '待分配'),
    completionReason: lead.completionReason,
    latestInterview: lead.latestInterview
      ? {
          ...lead.latestInterview,
          interviewTime: formatAdminDateTime(lead.latestInterview.interviewTime),
        }
      : undefined,
    resumeSummary: {
      education: toNonEmptyText(resumeSummary?.basicInfo.highestEducation),
      experience: toNonEmptyText(resumeSummary?.basicInfo.workYears),
      expectedCity: toNonEmptyText(resumeSummary?.jobExpectations[0]?.cityName),
      expectedRole: toNonEmptyText(resumeSummary?.jobExpectations[0]?.standardJobName),
      accessibilityNeeds: getStringArray(resumeSummary?.accessibilityTags),
      completeness: resumeSummary ? String(resumeSummary.completenessScore) : '-',
      attachmentResume: '附件简历需具备简历查看权限后访问',
    },
    deliveryRecord: [],
    jobInfo: {
      salary: '-',
      address: '-',
      accessibilityTags: [],
    },
    followRecords: mapFollowRecords(lead.followUpRecords ?? lead.followRecords),
    operationLogs: [],
  };
}
