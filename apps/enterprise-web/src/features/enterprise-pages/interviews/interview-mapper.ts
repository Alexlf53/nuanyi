import {
  InterviewStatus,
  interviewStatusLabelMap,
  interviewStatusMeta,
  type EnterpriseInterviewDetailDto,
  type EnterpriseInterviewListItemDto,
  type InterviewStatusHistoryDto,
} from '@nuanyi/shared-kernel';

import type {
  InterviewDetail,
  InterviewListQuery,
  InterviewMethod,
  InterviewRecord,
  InterviewTimelineItem,
} from './interview-contract';
import { findMockInterviewDetail } from './interview-mock';
import {
  getInterviewApiFieldGapPolicy,
  isExceptionInterviewStatus,
  isPendingInterviewDisplayStatus,
} from './interview-policy';

export function mapEnterpriseInterviewDtoForTypecheck(dto: EnterpriseInterviewDetailDto): InterviewDetail {
  return fromEnterpriseInterviewDetailDto(dto);
}

export function fromEnterpriseInterviewListItemDto(dto: EnterpriseInterviewListItemDto): InterviewRecord {
  const interviewId = dto.interviewId;
  if (!interviewId) {
    throw new Error('面试接口缺少 interviewId');
  }

  const detail = findMockInterviewDetail(interviewId);
  const fieldGapPolicy = getInterviewApiFieldGapPolicy();
  const latestHistory = dto.statusHistory.at(-1);
  return {
    interviewId,
    candidateName: dto.candidate?.name ?? detail?.candidateName ?? '未命名求职者',
    jobTitle: dto.job?.title ?? detail?.jobTitle ?? '未命名职位',
    method: normalizeInterviewMethod(dto.contactMethod ?? detail?.method),
    scheduledAt: formatInterviewDateTime(dto.scheduledAt ?? detail?.scheduledAt),
    locationSummary: dto.addressOrLink ?? detail?.locationLabel ?? fieldGapPolicy.locationLabelFallback,
    status: dto.status,
    statusSource: formatInterviewStatusSource(latestHistory?.sourceType),
    latestActionSummary: resolveInterviewLatestActionSummary(dto.status, latestHistory?.remark ?? detail?.latestNote),
    owner: detail?.owner ?? fieldGapPolicy.ownerLabelFallback,
    round: detail?.round ?? fieldGapPolicy.roundLabelFallback,
  };
}

export function fromEnterpriseInterviewDetailDto(dto: EnterpriseInterviewDetailDto): InterviewDetail {
  const interviewId = dto.interviewId;
  if (!interviewId) {
    throw new Error('面试详情接口缺少 interviewId');
  }

  const detail = findMockInterviewDetail(interviewId);
  const latestHistory = dto.statusHistory.at(-1);
  const fieldGapPolicy = getInterviewApiFieldGapPolicy();

  return {
    interviewId,
    candidateName: dto.candidate?.name ?? detail?.candidateName ?? '未命名求职者',
    jobTitle: dto.job?.title ?? detail?.jobTitle ?? '未命名职位',
    companyName: dto.company?.companyName ?? detail?.companyName ?? fieldGapPolicy.companyLabelFallback,
    owner: detail?.owner ?? fieldGapPolicy.ownerLabelFallback,
    interviewerName: dto.contactName
      ?? detail?.interviewerName
      ?? detail?.contactName
      ?? fieldGapPolicy.interviewerLabelFallback,
    interviewerMobile: dto.contactPhone
      ?? detail?.interviewerMobile
      ?? detail?.contactPhone
      ?? fieldGapPolicy.interviewerPhoneFallback,
    method: normalizeInterviewMethod(dto.contactMethod ?? detail?.method),
    scheduledAt: formatInterviewDateTime(dto.scheduledAt ?? detail?.scheduledAt),
    status: dto.status,
    round: detail?.round ?? fieldGapPolicy.roundLabelFallback,
    locationLabel: dto.addressOrLink ?? detail?.locationLabel ?? fieldGapPolicy.locationLabelFallback,
    contactName: dto.contactName ?? detail?.contactName ?? fieldGapPolicy.contactLabelFallback,
    contactPhone: dto.contactPhone ?? detail?.contactPhone ?? fieldGapPolicy.contactPhoneFallback,
    remark: dto.remark ?? detail?.remark ?? '暂无备注',
    statusDescription: interviewStatusMeta[dto.status].description,
    latestNote: latestHistory?.remark ?? detail?.latestNote ?? '暂无最近动态',
    history: dto.statusHistory?.length
      ? dto.statusHistory.map(fromInterviewStatusHistoryDto)
      : (detail?.history ?? []),
  };
}

export function matchesInterviewQuery(record: InterviewRecord, query: InterviewListQuery): boolean {
  const keyword = query.keyword?.trim();
  const matchesKeyword = keyword
    ? [record.candidateName, record.jobTitle, record.owner].some((value) => value.includes(keyword))
    : true;
  const matchesStatus = query.status && query.status !== 'all' ? matchesInterviewDisplayStatus(record.status, query.status) : true;
  const matchesMethod = query.method && query.method !== 'all' ? record.method === query.method : true;

  return matchesKeyword && matchesStatus && matchesMethod;
}

function matchesInterviewDisplayStatus(
  status: InterviewStatus,
  queryStatus: NonNullable<InterviewListQuery['status']>,
) {
  if (queryStatus === 'pending_confirmation') {
    return status === InterviewStatus.PendingConfirmation;
  }

  if (queryStatus === 'pending_interview') {
    return isPendingInterviewDisplayStatus(status);
  }

  if (queryStatus === 'passed') {
    return status === InterviewStatus.Passed;
  }

  if (queryStatus === 'not_passed') {
    return status === InterviewStatus.NotPassed;
  }

  if (queryStatus === 'exception') {
    return isExceptionInterviewStatus(status);
  }

  return status === queryStatus;
}

export function normalizeInterviewMethod(value: string | InterviewMethod | undefined): InterviewMethod {
  switch (value) {
    case 'online':
    case 'video':
      return 'video';
    case 'onsite':
      return 'onsite';
    case 'phone':
      return 'phone';
    default:
      return 'video';
  }
}

function fromInterviewStatusHistoryDto(history: InterviewStatusHistoryDto): InterviewTimelineItem {
  return {
    key: history.historyId,
    fromStatus: history.fromStatus,
    status: history.toStatus,
    source: formatInterviewStatusSource(history.sourceType),
    operator: history.operatorId ?? '系统记录',
    occurredAt: formatInterviewDateTime(history.createdAt),
    content: history.remark?.trim() || buildInterviewHistoryContent(history.toStatus),
  };
}

function formatInterviewStatusSource(sourceType: InterviewStatusHistoryDto['sourceType'] | undefined): string {
  switch (sourceType) {
    case 'enterprise':
      return '企业';
    case 'platform':
      return '平台客服';
    case 'candidate':
      return '求职者';
    case 'system':
      return '系统';
    default:
      return '未记录';
  }
}

function buildInterviewHistoryContent(status: InterviewStatus): string {
  return `面试状态更新为${interviewStatusLabelMap[status]}。`;
}

function resolveInterviewLatestActionSummary(status: InterviewStatus, latestNote: string | undefined): string {
  const normalizedLatestNote = latestNote?.trim();
  if (normalizedLatestNote) {
    return normalizedLatestNote;
  }

  return interviewStatusMeta[status].description;
}

function formatInterviewDateTime(value: string | undefined): string {
  if (!value) {
    return '待安排';
  }

  return value.replace('T', ' ').replace(/\.\d{3}Z$/, '');
}
