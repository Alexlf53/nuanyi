import { createApplicationRecordFromCreated } from './miniapp-application-record-mapper';
import { applicationRecords, browseRecords, recordRuntimeCopy } from './mp-fixture';
import {
  createApplicationRecordFromInterview,
  mergeApplicationRecordWithInterview,
  type MiniappInterviewViewModel
} from './miniapp-interview-mapper';
import type { ApplicationCreateViewModel, ApplicationRecord, JobSummary } from '@/types/models';

type ApplicationRecordJob = Pick<JobSummary, 'id' | 'title' | 'salaryRange' | 'companyName' | 'companyLogoUrl' | 'workDistrict'>;

const createdApplicationRecords: ApplicationRecord[] = [];
const apiApplicationRecords: ApplicationRecord[] = [];
const apiInterviewRecords: ApplicationRecord[] = [];
let hasLoadedApiApplicationRecords = false;
let hasLoadedApiInterviewRecords = false;

export function rememberCreatedApplicationRecord(created: ApplicationCreateViewModel, job?: ApplicationRecordJob) {
  const nextRecord = createApplicationRecordFromCreated(created, job);
  const existingIndex = createdApplicationRecords.findIndex((item) => item.id === nextRecord.id);

  if (existingIndex >= 0) {
    createdApplicationRecords.splice(existingIndex, 1, nextRecord);
    return nextRecord;
  }

  createdApplicationRecords.unshift(nextRecord);
  return nextRecord;
}

export function getApplicationRecordData() {
  const applicationItems = hasLoadedApiApplicationRecords
    ? [
      ...apiApplicationRecords,
      ...createdApplicationRecords.filter((item) => !apiApplicationRecords.some((apiRecord) => apiRecord.id === item.id)),
    ]
    : [
      ...apiInterviewRecords,
      ...apiApplicationRecords.filter((item) => !apiInterviewRecords.some((apiRecord) => apiRecord.id === item.id)),
      ...createdApplicationRecords.filter((item) => (
        !apiApplicationRecords.some((apiRecord) => apiRecord.id === item.id)
        && !apiInterviewRecords.some((apiRecord) => apiRecord.id === item.id)
      )),
      ...applicationRecords.filter((item) => (
        !createdApplicationRecords.some((created) => created.id === item.id)
        && !apiApplicationRecords.some((apiRecord) => apiRecord.id === item.id)
        && !apiInterviewRecords.some((apiRecord) => apiRecord.id === item.id)
      ))
    ];

  return {
    browseScene: {
      items: browseRecords,
      runtimeCopy: recordRuntimeCopy
    },
    applicationScene: {
      items: applicationItems,
      runtimeCopy: recordRuntimeCopy
    },
    interviewScene: {
      items: hasLoadedApiInterviewRecords ? apiInterviewRecords : applicationItems.filter((item) => item.interview),
      runtimeCopy: recordRuntimeCopy
    }
  };
}

export function getApplicationRecordDetail(applicationId?: string) {
  const data = getApplicationRecordData();

  return data.applicationScene.items.find((item) => item.id === applicationId)
    ?? data.interviewScene.items.find((item) => item.id === applicationId)
    ?? data.applicationScene.items[0];
}

export function mergeInterviewRecordsFromApi(interviews: MiniappInterviewViewModel[], options: { append?: boolean } = {}) {
  const currentData = getApplicationRecordData();
  const nextRecords = interviews.map((interview) => {
    const existingRecord = currentData.applicationScene.items.find((item) => item.id === interview.applicationId)
      ?? currentData.interviewScene.items.find((item) => item.id === interview.applicationId);

    return existingRecord
      ? mergeApplicationRecordWithInterview(existingRecord, interview)
      : createApplicationRecordFromInterview(interview);
  });

  hasLoadedApiInterviewRecords = true;
  if (!options.append) {
    apiInterviewRecords.splice(0, apiInterviewRecords.length, ...nextRecords);
    return getApplicationRecordData();
  }

  for (const record of nextRecords) {
    const existingIndex = apiInterviewRecords.findIndex((item) => item.id === record.id);

    if (existingIndex >= 0) {
      apiInterviewRecords.splice(existingIndex, 1, record);
    } else {
      apiInterviewRecords.push(record);
    }
  }

  return getApplicationRecordData();
}

export function mergeApplicationRecordsFromApi(records: ApplicationRecord[], options: { append: boolean }) {
  hasLoadedApiApplicationRecords = true;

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
  hasLoadedApiApplicationRecords = true;
  const existingIndex = apiApplicationRecords.findIndex((item) => item.id === record.id);

  if (existingIndex >= 0) {
    apiApplicationRecords.splice(existingIndex, 1, record);
  } else {
    apiApplicationRecords.unshift(record);
  }

  return getApplicationRecordDetail(record.id);
}

export function upsertInterviewRecord(interview: MiniappInterviewViewModel) {
  hasLoadedApiInterviewRecords = true;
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
  createdApplicationRecords.splice(0, createdApplicationRecords.length);
  apiApplicationRecords.splice(0, apiApplicationRecords.length);
  apiInterviewRecords.splice(0, apiInterviewRecords.length);
  hasLoadedApiApplicationRecords = false;
  hasLoadedApiInterviewRecords = false;
}
