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
import { getInterviewApiFieldGapPolicy } from './interview-policy';

export function fromEnterpriseInterviewListItemDto(dto: EnterpriseInterviewListItemDto): InterviewRecord {
  const interviewId = dto.interviewId;
  if (!interviewId) {
    throw new Error('面试接口缺少 interviewId');
  }

  const fieldGapPolicy = getInterviewApiFieldGapPolicy();
  const latestHistory = dto.statusHistory.at(-1);
  const method = normalizeInterviewMethod(dto.interviewMethod);
  return {
    interviewId,
    candidateName: dto.candidate?.name ?? '未命名求职者',
    jobTitle: dto.job?.title ?? '未命名职位',
    method,
    scheduledAt: formatInterviewDateTime(dto.interviewTime),
    locationSummary: method === 'video'
      ? dto.interviewLink
      : method === 'onsite'
        ? dto.interviewLocation
        : undefined,
    status: dto.status,
    statusSource: formatInterviewStatusSource(latestHistory?.sourceType),
    latestActionSummary: resolveInterviewLatestActionSummary(dto.status, latestHistory?.remark),
    owner: fieldGapPolicy.ownerLabelFallback,
    round: fieldGapPolicy.roundLabelFallback,
  };
}

export function fromEnterpriseInterviewDetailDto(dto: EnterpriseInterviewDetailDto): InterviewDetail {
  const interviewId = dto.interviewId;
  if (!interviewId) {
    throw new Error('面试详情接口缺少 interviewId');
  }

  const latestHistory = dto.statusHistory.at(-1);
  const fieldGapPolicy = getInterviewApiFieldGapPolicy();
  const method = normalizeInterviewMethod(dto.interviewMethod);

  return {
    interviewId,
    candidateId: dto.candidate.userId,
    candidateName: dto.candidate?.name ?? '未命名求职者',
    jobTitle: dto.job?.title ?? '未命名职位',
    companyName: dto.company?.companyName ?? fieldGapPolicy.companyLabelFallback,
    owner: fieldGapPolicy.ownerLabelFallback,
    interviewerName: dto.contactName
      ?? fieldGapPolicy.interviewerLabelFallback,
    interviewerMobile: dto.contactPhone
      ?? fieldGapPolicy.interviewerPhoneFallback,
    method,
    scheduledAt: formatInterviewDateTime(dto.interviewTime),
    status: dto.status,
    round: fieldGapPolicy.roundLabelFallback,
    interviewLink: dto.interviewLink,
    interviewLocation: dto.interviewLocation,
    contactName: dto.contactName ?? fieldGapPolicy.contactLabelFallback,
    contactPhone: dto.contactPhone ?? fieldGapPolicy.contactPhoneFallback,
    remark: dto.remark ?? '暂无备注',
    statusDescription: interviewStatusMeta[dto.status].description,
    latestNote: latestHistory?.remark ?? '暂无最近动态',
    history: dto.statusHistory?.length
      ? dto.statusHistory.map(fromInterviewStatusHistoryDto)
      : [],
  };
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
    operator: history.operatorName,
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
