import type { EnterpriseInterviewMethod } from '@nuanyi/shared-kernel';
import { getInterviewStatusView } from './miniapp-interview-status';
import { mapMiniappJob, type MiniappJobDto } from './miniapp-job-mapper';
import type {
  ApplicationRecord,
  InterviewStatus,
  InterviewStatusView,
} from '@/types/models';

interface ApiResponseDto<T> {
  success: boolean;
  data: T;
}

interface PageResponseDto<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

interface MiniappInterviewCompanyDto {
  companyId: string;
  companyName: string;
}

interface MiniappInterviewStatusHistoryDto {
  historyId: string;
  fromStatus?: InterviewStatus;
  toStatus: InterviewStatus;
  sourceType: 'candidate' | 'enterprise' | 'platform' | 'system';
  remark?: string;
  createdAt: string;
}

export interface MiniappInterviewDto {
  interviewId: string;
  applicationId: string;
  status: InterviewStatus;
  interviewTime?: string;
  interviewMethod?: EnterpriseInterviewMethod;
  interviewLink?: string;
  interviewLocation?: string;
  contactName?: string;
  contactMobile?: string;
  remark?: string;
  statusHistory: MiniappInterviewStatusHistoryDto[];
  createdAt: string;
  updatedAt: string;
  job: MiniappJobDto;
  company: MiniappInterviewCompanyDto;
}

export type MiniappInterviewListResponse =
  | ApiResponseDto<PageResponseDto<MiniappInterviewDto>>
  | PageResponseDto<MiniappInterviewDto>;
export type MiniappInterviewDetailResponse =
  | ApiResponseDto<MiniappInterviewDto>
  | MiniappInterviewDto;
export interface MiniappInterviewActionRequestDto {
  remark?: string;
}
export type MiniappInterviewActionResponse =
  | ApiResponseDto<{ interview: MiniappInterviewDto }>
  | { interview: MiniappInterviewDto };

export interface MiniappInterviewViewModel {
  interviewId: string;
  applicationId: string;
  status: InterviewStatus;
  statusView: InterviewStatusView;
  job: ApplicationRecord['job'];
  time?: string;
  method?: string;
  interviewLink?: string;
  interviewLocation?: string;
  contactName?: string;
  contactMobile?: string;
  remark?: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: Array<{
    id: string;
    fromStatus?: InterviewStatus;
    toStatus: InterviewStatus;
    statusView: InterviewStatusView;
    sourceText: string;
    remark?: string;
    createdAt: string;
  }>;
}

export interface MiniappInterviewPageViewModel {
  items: MiniappInterviewViewModel[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasMore: boolean;
  };
}

function unwrapResponse<T>(response: ApiResponseDto<T> | T): T {
  return typeof response === 'object' && response !== null && 'data' in response
    ? response.data
    : response;
}

function formatDisplayTime(value: string) {
  const date = new Date(value);
  const pad = (input: number) => String(input).padStart(2, '0');

  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatInterviewMethod(method?: EnterpriseInterviewMethod) {
  if (!method) return undefined;

  return {
    online: '线上面试',
    onsite: '现场面试',
    phone: '电话面试',
  }[method];
}

function sourceText(
  sourceType: MiniappInterviewStatusHistoryDto['sourceType'],
) {
  const sourceMap: Record<
    MiniappInterviewStatusHistoryDto['sourceType'],
    string
  > = {
    candidate: '求职者',
    enterprise: '企业反馈',
    platform: '平台客服',
    system: '系统记录',
  };

  return sourceMap[sourceType];
}

export function mapMiniappInterview(
  input: MiniappInterviewDto,
): MiniappInterviewViewModel {
  const statusView = getInterviewStatusView(input.status);
  const statusHistory = [...input.statusHistory].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );

  return {
    interviewId: input.interviewId,
    applicationId: input.applicationId,
    status: input.status,
    statusView,
    job: mapMiniappJob(input.job),
    time: input.interviewTime ? formatDisplayTime(input.interviewTime) : undefined,
    method: formatInterviewMethod(input.interviewMethod),
    interviewLink: input.interviewLink,
    interviewLocation: input.interviewLocation,
    contactName: input.contactName,
    contactMobile: input.contactMobile,
    remark: input.remark,
    createdAt: input.createdAt,
    updatedAt: input.updatedAt,
    statusHistory: statusHistory.map((item) => ({
      id: item.historyId,
      fromStatus: item.fromStatus,
      toStatus: item.toStatus,
      statusView: getInterviewStatusView(item.toStatus),
      sourceText: sourceText(item.sourceType),
      remark: item.remark,
      createdAt: formatDisplayTime(item.createdAt),
    })),
  };
}

export function mapMiniappInterviewListResponse(
  response: MiniappInterviewListResponse,
): MiniappInterviewPageViewModel {
  const page = unwrapResponse(response);

  return {
    items: page.items.map(mapMiniappInterview),
    pagination: {
      ...page.pagination,
      hasMore: page.pagination.page < page.pagination.totalPages,
    },
  };
}

export function mapMiniappInterviewDetailResponse(
  response: MiniappInterviewDetailResponse,
): MiniappInterviewViewModel {
  return mapMiniappInterview(unwrapResponse(response));
}

export function mapMiniappInterviewActionResponse(
  response: MiniappInterviewActionResponse,
): MiniappInterviewViewModel {
  return mapMiniappInterview(unwrapResponse(response).interview);
}

export function createApplicationRecordFromInterview(
  interview: MiniappInterviewViewModel,
): ApplicationRecord {
  const latestHistory = interview.statusHistory[0];
  return {
    id: interview.applicationId,
    job: interview.job,
    statusText: interview.statusView.label,
    statusTone: interview.statusView.tone,
    submittedAt: interview.createdAt,
    updatedAt: interview.updatedAt,
    statusSource:
      latestHistory?.sourceText === '平台客服'
        ? 'platform'
        : latestHistory?.sourceText === '企业反馈'
          ? 'enterprise'
          : 'system',
    statusSourceText: latestHistory?.sourceText ?? '系统记录',
    latestRemark: latestHistory?.remark ?? interview.remark,
    timeline: [
      {
        id: `${interview.interviewId}-status`,
        time:
          latestHistory?.createdAt ?? formatDisplayTime(interview.updatedAt),
        statusText: interview.statusView.label,
        sourceText: latestHistory?.sourceText ?? '企业反馈',
        remark: latestHistory?.remark ?? interview.statusView.description,
      },
    ],
    interview: {
      interviewId: interview.interviewId,
      roundIndex: 1,
      status: interview.status,
      statusView: interview.statusView,
      time: interview.time,
      method: interview.method,
      interviewLink: interview.interviewLink,
      interviewLocation: interview.interviewLocation,
      contactName: interview.contactName,
      contactMobile: interview.contactMobile,
      remark: interview.remark,
      updatedAt: interview.updatedAt,
      statusHistory: interview.statusHistory,
    },
  };
}

export function mergeApplicationRecordWithInterview(
  record: ApplicationRecord,
  interview: MiniappInterviewViewModel,
): ApplicationRecord {
  const latestHistory = interview.statusHistory[0];
  return {
    ...record,
    statusText: interview.statusView.label,
    statusTone: interview.statusView.tone,
    updatedAt: interview.updatedAt,
    statusSource:
      latestHistory?.sourceText === '平台客服'
        ? 'platform'
        : latestHistory?.sourceText === '企业反馈'
          ? 'enterprise'
          : 'system',
    statusSourceText: latestHistory?.sourceText ?? '系统记录',
    latestRemark: latestHistory?.remark ?? interview.remark,
    timeline:
      interview.statusHistory.length > 0
        ? interview.statusHistory.map((item) => ({
            id: item.id,
            time: item.createdAt,
            statusText: item.statusView.label,
            sourceText: item.sourceText,
            remark: item.remark ?? item.statusView.description,
          }))
        : record.timeline,
    interview: {
      interviewId: interview.interviewId,
      roundIndex: record.interview?.roundIndex ?? 1,
      status: interview.status,
      statusView: interview.statusView,
      time: interview.time,
      method: interview.method,
      interviewLink: interview.interviewLink,
      interviewLocation: interview.interviewLocation,
      contactName: interview.contactName,
      contactMobile: interview.contactMobile,
      remark: interview.remark,
      updatedAt: interview.updatedAt,
      statusHistory: interview.statusHistory,
    },
  };
}
