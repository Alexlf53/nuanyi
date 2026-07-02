import { createApplicationRecordFromCreated } from './miniapp-application-record-mapper';
import { applicationRecords, browseRecords, recordRuntimeCopy } from './mp-fixture';
import type { ApplicationCreateViewModel, ApplicationRecord, JobSummary } from '@/types/models';

type ApplicationRecordJob = Pick<JobSummary, 'id' | 'title' | 'salaryRange' | 'companyName' | 'workDistrict'>;

const createdApplicationRecords: ApplicationRecord[] = [];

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
  const applicationItems = [
    ...createdApplicationRecords,
    ...applicationRecords.filter((item) => !createdApplicationRecords.some((created) => created.id === item.id))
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
      items: applicationItems.filter((item) => item.interview),
      runtimeCopy: recordRuntimeCopy
    }
  };
}

export function getApplicationRecordDetail(applicationId?: string) {
  const data = getApplicationRecordData();

  return data.applicationScene.items.find((item) => item.id === applicationId) ?? data.applicationScene.items[0];
}

export function resetCreatedApplicationRecordsForTest() {
  createdApplicationRecords.splice(0, createdApplicationRecords.length);
}
