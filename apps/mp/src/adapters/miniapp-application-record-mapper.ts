import {
  ApplicationStatus,
  applicationStatusMeta,
  InterviewStatus,
  JobStatus,
  interviewStatusMeta,
  type StatusMeta,
  type EnterpriseInterviewMethod,
} from '@nuanyi/shared-kernel';
import { getInterviewStatusView } from './miniapp-interview-status';
import { mapMiniappJob, type MiniappJobDto } from './miniapp-job-mapper';
import type { ApplicationCreateViewModel } from './miniapp-application-mapper';
import type { ApplicationRecord, ApplicationStatusTone } from '@/types/models';

type ApplicationSourceType = 'candidate' | 'enterprise' | 'platform' | 'system';
type TimelineStatus = ApplicationStatus | InterviewStatus;

const timelineStatusMeta: Record<TimelineStatus, StatusMeta> = {
  ...applicationStatusMeta,
  ...interviewStatusMeta,
};

export interface MiniappApplicationRecordListItemDto {
  applicationId: string;
  status: ApplicationStatus;
  statusSource?: ApplicationSourceType;
  latestRemark?: string;
  submittedAt: string;
  updatedAt: string;
  interviewResultSummary?: {
    interviewId: string;
    status: 'passed' | 'not_passed';
    concludedAt: string;
    remark?: string;
  };
  job: MiniappJobDto;
  company: {
    companyId: string;
    companyName: string;
    companyLogoUrl?: string;
  };
  resumeSnapshot: {
    resumeSnapshotId: string;
    resumeId: string;
    completion: {
      score: number;
      missingItems: string[];
    };
  };
}

export interface MiniappApplicationRecordDetailDto extends MiniappApplicationRecordListItemDto {
  interview?: {
    interviewId: string;
    status: InterviewStatus;
    interviewTime?: string;
    interviewMethod?: EnterpriseInterviewMethod;
    interviewLink?: string;
    interviewLocation?: string;
    contactName?: string;
    contactMobile?: string;
    remark?: string;
    updatedAt: string;
  };
  statusHistory: Array<{
    historyId: string;
    fromStatus?: TimelineStatus;
    toStatus: TimelineStatus;
    sourceType: ApplicationSourceType;
    operatorId?: string;
    remark?: string;
    createdAt: string;
  }>;
}

export interface MiniappApplicationRecordPageDto {
  items: MiniappApplicationRecordListItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface MiniappApplicationRecordPageViewModel {
  items: ApplicationRecord[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasMore: boolean;
  };
}

function formatDateTime(value: string) {
  const date = value ? new Date(value) : undefined;
  if (!date || Number.isNaN(date.getTime())) {
    return '刚刚';
  }

  const pad = (input: number) => String(input).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatTimelineTime(value: string) {
  const date = value ? new Date(value) : undefined;
  if (!date || Number.isNaN(date.getTime())) {
    return '刚刚';
  }

  const pad = (input: number) => String(input).padStart(2, '0');

  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatInterviewTime(value?: string) {
  if (!value) return undefined;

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

function sourceText(sourceType?: ApplicationSourceType) {
  const sourceMap: Record<ApplicationSourceType, string> = {
    candidate: '求职者',
    enterprise: '企业反馈',
    platform: '平台客服',
    system: '系统记录',
  };

  return sourceType ? sourceMap[sourceType] : '系统记录';
}

function timelineSourceText(sourceType: ApplicationSourceType) {
  const sourceMap: Record<ApplicationSourceType, string> = {
    candidate: '求职者',
    enterprise: '企业',
    platform: '平台客服',
    system: '系统记录',
  };

  return sourceMap[sourceType];
}

function statusView(status: TimelineStatus): {
  label: string;
  tone: ApplicationStatusTone;
  description: string;
} {
  const meta = timelineStatusMeta[status];

  return {
    label: meta.label,
    tone: meta.tone,
    description: meta.description,
  };
}

export function mapMiniappApplicationRecordListItem(
  dto: MiniappApplicationRecordListItemDto,
): ApplicationRecord {
  const view = statusView(dto.status);
  const submittedAt = formatDateTime(dto.submittedAt);
  const updatedAt = formatDateTime(dto.updatedAt);
  const statusSource = dto.statusSource ?? 'system';
  const latestRemark = dto.latestRemark ?? view.description;

  return {
    id: dto.applicationId,
    job: mapMiniappJob(dto.job),
    statusText: view.label,
    statusTone: view.tone,
    submittedAt,
    updatedAt,
    statusSource,
    statusSourceText: sourceText(statusSource),
    latestRemark,
    resumeSnapshotCompletion: dto.resumeSnapshot.completion,
    timeline: [
      {
        id: `${dto.applicationId}-status`,
        time: formatTimelineTime(dto.updatedAt),
        statusText: view.label,
        sourceText: sourceText(statusSource),
        remark: latestRemark,
      },
    ],
  };
}

export function mapMiniappApplicationRecordPage(
  dto: MiniappApplicationRecordPageDto,
): MiniappApplicationRecordPageViewModel {
  const { page, pageSize, totalItems, totalPages } = dto.pagination;

  return {
    items: dto.items.map(mapMiniappApplicationRecordListItem),
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages,
      hasMore: page < totalPages,
    },
  };
}

export function mapMiniappApplicationRecordDetail(
  dto: MiniappApplicationRecordDetailDto,
): ApplicationRecord {
  const base = mapMiniappApplicationRecordListItem(dto);
  const timeline = dto.statusHistory;
  const latestHistory = timeline[timeline.length - 1];

  return {
    ...base,
    statusSource: latestHistory?.sourceType ?? base.statusSource,
    statusSourceText: latestHistory
      ? sourceText(latestHistory.sourceType)
      : base.statusSourceText,
    latestRemark: latestHistory?.remark ?? base.latestRemark,
    ...(dto.interview ? {
      interview: {
        interviewId: dto.interview.interviewId,
        roundIndex: 1,
        status: dto.interview.status,
        statusView: getInterviewStatusView(dto.interview.status),
        time: formatInterviewTime(dto.interview.interviewTime),
        method: formatInterviewMethod(dto.interview.interviewMethod),
        interviewLink: dto.interview.interviewLink,
        interviewLocation: dto.interview.interviewLocation,
        contactName: dto.interview.contactName,
        contactMobile: dto.interview.contactMobile,
        remark: dto.interview.remark,
        updatedAt: dto.interview.updatedAt,
      },
    } : {}),
    timeline:
      timeline.length > 0
        ? timeline.map((item) => {
            const view = statusView(item.toStatus);
            const hasInvitationView = item.toStatus === ApplicationStatus.InterviewInvited;
            const statusText = item.toStatus === InterviewStatus.PendingConfirmation
              ? '待求职者接受面试'
              : hasInvitationView
                ? '已邀约面试'
                : view.label;
            const remark = item.remark ?? (item.toStatus === InterviewStatus.Passed
              ? '恭喜，面试通过'
              : view.description);
            return {
              id: item.historyId,
              time: formatTimelineTime(item.createdAt),
              statusText,
              sourceText: timelineSourceText(item.sourceType),
              remark,
              hasInvitationView,
            };
          })
        : base.timeline,
  };
}

export function createApplicationRecordFromCreated(
  created: ApplicationCreateViewModel,
): ApplicationRecord {
  const submittedAt = formatDateTime(created.submittedAt);
  const timelineTime = formatTimelineTime(created.submittedAt);

  return {
    id: created.applicationId,
    job: mapMiniappJob({
      ...created.job,
      companyCertified: undefined,
      status: JobStatus.Published,
    }),
    statusText: '已投递',
    statusTone: 'info',
    submittedAt,
    updatedAt: submittedAt,
    statusSource: 'system',
    statusSourceText: '系统记录',
    latestRemark: '投递成功，已生成求职者侧投递记录。',
    resumeSnapshotCompletion: created.resumeSnapshotCompletion,
    timeline: [
      {
        id: `${created.applicationId}-submitted`,
        time: timelineTime,
        statusText: '已投递',
        sourceText: '系统记录',
        remark: '投递成功，已生成求职者侧投递记录。',
      },
      {
        id: `${created.applicationId}-resume-snapshot`,
        time: timelineTime,
        statusText: '简历快照已生成',
        sourceText: '系统记录',
        remark: `投递时简历快照完整度 ${created.resumeSnapshotCompletion.score}%。`,
      },
    ],
  };
}
