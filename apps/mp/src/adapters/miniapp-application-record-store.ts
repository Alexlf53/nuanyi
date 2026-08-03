import {
  createApplicationRecordFromInterview,
  mergeApplicationRecordWithInterview,
  type MiniappInterviewViewModel
} from './miniapp-interview-mapper';
import type { ApplicationRecord, ListRuntimeCopy } from '@/types/models';

const recordRuntimeCopy: ListRuntimeCopy = {
  loading: {
    state: 'loading',
    title: '正在加载记录',
    description: '正在同步你的投递和面试记录，请稍候。',
  },
  empty: {
    state: 'empty',
    title: '暂无记录',
    description: '当前分类还没有记录，有新的投递或面试进展后会在这里展示。',
  },
  error: {
    state: 'error',
    title: '记录暂时加载失败',
    description: '当前网络或服务状态不稳定，稍后可重试刷新。',
    actionText: '重试',
  },
};

const apiApplicationRecords: ApplicationRecord[] = [];
const apiInterviewRecords: ApplicationRecord[] = [];

function selectLatestRecordsByJob(records: ApplicationRecord[]) {
  const recordsByJobId = new Map<string, ApplicationRecord>();

  for (const record of records) {
    const existingRecord = recordsByJobId.get(record.job.id);

    if (!existingRecord || record.updatedAt > existingRecord.updatedAt) {
      recordsByJobId.set(record.job.id, record);
    }
  }

  return recordsByJobId;
}

export function getApplicationRecordData() {
  const applicationRecordsByJobId = selectLatestRecordsByJob(apiApplicationRecords);
  const interviewRecordsByJobId = selectLatestRecordsByJob(apiInterviewRecords);
  const applicationItems = [...applicationRecordsByJobId.values()].map((record) => {
    const interviewRecord = interviewRecordsByJobId.get(record.job.id);

    if (!interviewRecord?.interview) {
      return record;
    }

    return {
      ...record,
      statusText: interviewRecord.statusText,
      statusTone: interviewRecord.statusTone,
      updatedAt: interviewRecord.updatedAt,
      statusSource: interviewRecord.statusSource,
      statusSourceText: interviewRecord.statusSourceText,
      latestRemark: interviewRecord.latestRemark,
      timeline: interviewRecord.timeline,
      interview: interviewRecord.interview,
    };
  });

  return {
    applicationScene: {
      items: applicationItems,
      runtimeCopy: recordRuntimeCopy
    },
    interviewScene: {
      items: applicationItems.filter((item) => item.interview),
      runtimeCopy: recordRuntimeCopy
    }
  };
}

export function getApplicationRecordDetail(applicationId?: string) {
  if (applicationId) {
    // The detail endpoint carries the complete application history. List-level
    // interview aggregation only contains interview history and must not replace it.
    return apiApplicationRecords.find((item) => item.id === applicationId)
      ?? getApplicationRecordData().interviewScene.items.find((item) => item.id === applicationId);
  }

  return getApplicationRecordData().applicationScene.items[0];
}

export function mergeInterviewRecordsFromApi(interviews: MiniappInterviewViewModel[], options: { append?: boolean } = {}) {
  const recordsByApplicationId = new Map(
    options.append ? apiInterviewRecords.map((record) => [record.id, record]) : [],
  );

  for (const interview of interviews) {
    const existingRecord = recordsByApplicationId.get(interview.applicationId)
      ?? apiApplicationRecords.find((item) => item.id === interview.applicationId);
    const nextRecord = existingRecord
      ? mergeApplicationRecordWithInterview(existingRecord, interview)
      : createApplicationRecordFromInterview(interview);
    const existingInterviewRecord = recordsByApplicationId.get(interview.applicationId);

    if (!existingInterviewRecord || interview.updatedAt >= existingInterviewRecord.updatedAt) {
      recordsByApplicationId.set(interview.applicationId, nextRecord);
    }
  }

  apiInterviewRecords.splice(0, apiInterviewRecords.length, ...recordsByApplicationId.values());

  return getApplicationRecordData();
}

export function mergeApplicationRecordsFromApi(records: ApplicationRecord[], options: { append: boolean }) {
  if (!options.append) {
    apiApplicationRecords.splice(0, apiApplicationRecords.length, ...records);
    return getApplicationRecordData();
  }

  for (const record of records) {
    const existingIndex = apiApplicationRecords.findIndex((item) => item.id === record.id);

    if (existingIndex >= 0) {
      apiApplicationRecords.splice(existingIndex, 1, record);
    } else {
      apiApplicationRecords.push(record);
    }
  }

  return getApplicationRecordData();
}

export function upsertApplicationRecordFromApi(record: ApplicationRecord) {
  const existingIndex = apiApplicationRecords.findIndex((item) => item.id === record.id);

  if (existingIndex >= 0) {
    apiApplicationRecords.splice(existingIndex, 1, record);
  } else {
    apiApplicationRecords.unshift(record);
  }

  return getApplicationRecordDetail(record.id);
}

export function upsertInterviewRecord(interview: MiniappInterviewViewModel) {
  const currentData = getApplicationRecordData();
  const existingRecord = currentData.applicationScene.items.find((item) => item.id === interview.applicationId);
  const nextRecord = existingRecord
    ? mergeApplicationRecordWithInterview(existingRecord, interview)
    : createApplicationRecordFromInterview(interview);
  const existingIndex = apiInterviewRecords.findIndex((item) => item.id === nextRecord.id);

  if (existingIndex >= 0) {
    apiInterviewRecords.splice(existingIndex, 1, nextRecord);
  } else {
    apiInterviewRecords.unshift(nextRecord);
  }

  return nextRecord;
}

export function resetCreatedApplicationRecordsForTest() {
  apiApplicationRecords.splice(0, apiApplicationRecords.length);
  apiInterviewRecords.splice(0, apiInterviewRecords.length);
}
