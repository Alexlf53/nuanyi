import { ApplicationStatus, applicationStatusMeta } from '@nuanyi/shared-kernel';
import type { ApplicationCreateViewModel, ApplicationRecord, ApplicationStatusTone, JobSummary } from '@/types/models';

type ApplicationRecordJob = Pick<JobSummary, 'id' | 'title' | 'salaryRange' | 'companyName' | 'companyLogoUrl' | 'workDistrict'>;
type ApplicationSourceType = 'enterprise' | 'platform' | 'system';

export interface MiniappApplicationRecordListItemDto {
  applicationId: string;
  status: ApplicationStatus | string;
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
  job: {
    jobId: string;
    jobGroupId: string;
    title: string;
  };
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
  statusHistory: Array<{
    historyId: string;
    fromStatus?: ApplicationStatus | string;
    toStatus: ApplicationStatus | string;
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

function normalizeJob(created: ApplicationCreateViewModel, job?: ApplicationRecordJob): ApplicationRecordJob {
  return {
    id: job?.id ?? created.jobId,
    title: job?.title ?? created.jobTitle,
    salaryRange: job?.salaryRange ?? '薪资待同步',
    companyName: job?.companyName ?? created.companyName,
    companyLogoUrl: job?.companyLogoUrl,
    workDistrict: job?.workDistrict ?? '地区待同步'
  };
}

function sourceText(sourceType?: ApplicationSourceType) {
  const sourceMap: Record<ApplicationSourceType, string> = {
    enterprise: '企业反馈',
    platform: '平台客服',
    system: '系统记录'
  };

  return sourceType ? sourceMap[sourceType] : '系统记录';
}

function statusView(status: ApplicationStatus | string): { label: string; tone: ApplicationStatusTone; description: string } {
  const meta = applicationStatusMeta[status as ApplicationStatus];

  if (meta) {
    return {
      label: status === ApplicationStatus.PlatformFollowing ? '进度同步中' : meta.label,
      tone: meta.tone as ApplicationStatusTone,
      description: meta.description
    };
  }

  return {
    label: '进度已更新',
    tone: 'info',
    description: '投递进度已更新，请查看详情。'
  };
}

function normalizeApiJob(dto: MiniappApplicationRecordListItemDto): ApplicationRecordJob {
  return {
    id: dto.job.jobId,
    title: dto.job.title,
    salaryRange: '薪资见职位详情',
    companyName: dto.company.companyName,
    companyLogoUrl: dto.company.companyLogoUrl,
    workDistrict: '地点见职位详情'
  };
}

export function mapMiniappApplicationRecordListItem(dto: MiniappApplicationRecordListItemDto): ApplicationRecord {
  const view = statusView(dto.status);
  const submittedAt = formatDateTime(dto.submittedAt);
  const updatedAt = formatDateTime(dto.updatedAt);
  const statusSource = dto.statusSource ?? 'system';
  const latestRemark = dto.latestRemark ?? view.description;

  return {
    id: dto.applicationId,
    job: normalizeApiJob(dto),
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
        remark: latestRemark
      }
    ]
  };
}

export function mapMiniappApplicationRecordPage(dto: MiniappApplicationRecordPageDto): MiniappApplicationRecordPageViewModel {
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

export function mapMiniappApplicationRecordDetail(dto: MiniappApplicationRecordDetailDto): ApplicationRecord {
  const base = mapMiniappApplicationRecordListItem(dto);
  const timeline = [...dto.statusHistory].sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
  const latestHistory = timeline[0];

  return {
    ...base,
    statusSource: latestHistory?.sourceType ?? base.statusSource,
    statusSourceText: latestHistory ? sourceText(latestHistory.sourceType) : base.statusSourceText,
    latestRemark: latestHistory?.remark ?? base.latestRemark,
    timeline: timeline.length > 0
      ? timeline.map((item) => {
        const view = statusView(item.toStatus);
        return {
          id: item.historyId,
          time: formatTimelineTime(item.createdAt),
          statusText: view.label,
          sourceText: sourceText(item.sourceType),
          remark: item.remark ?? view.description
        };
      })
      : base.timeline
  };
}

export function createApplicationRecordFromCreated(
  created: ApplicationCreateViewModel,
  job?: ApplicationRecordJob
): ApplicationRecord {
  const submittedAt = formatDateTime(created.submittedAt);
  const timelineTime = formatTimelineTime(created.submittedAt);

  return {
    id: created.applicationId,
    job: normalizeJob(created, job),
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
        remark: '投递成功，已生成求职者侧投递记录。'
      },
      {
        id: `${created.applicationId}-resume-snapshot`,
        time: timelineTime,
        statusText: '简历快照已生成',
        sourceText: '系统记录',
        remark: `投递时简历快照完整度 ${created.resumeSnapshotCompletion.score}%。`
      }
    ]
  };
}
