import type { ApplicationCreateViewModel, ApplicationRecord, JobSummary } from '@/types/models';

type ApplicationRecordJob = Pick<JobSummary, 'id' | 'title' | 'salaryRange' | 'companyName' | 'workDistrict'>;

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
    workDistrict: job?.workDistrict ?? '地区待同步'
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
