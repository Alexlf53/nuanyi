import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { mapMiniappApplicationRecordPage, type MiniappApplicationRecordPageDto } from '../src/adapters/miniapp-application-record-mapper.ts';
import { mapMiniappInterviewListResponse, type MiniappInterviewListResponse } from '../src/adapters/miniapp-interview-mapper.ts';
import {
  getApplicationRecordData,
  mergeApplicationRecordsFromApi,
  mergeInterviewRecordsFromApi,
  resetCreatedApplicationRecordsForTest,
} from '../src/adapters/miniapp-application-record-store.ts';

function createPage(interviewIds: string[], page: number, totalItems: number): MiniappInterviewListResponse {
  return {
    success: true,
    data: {
      items: interviewIds.map((interviewId) => ({
        interviewId,
        applicationId: `application-${interviewId}`,
        status: 'pending_confirmation',
        statusHistory: [],
        createdAt: '2026-07-13T04:00:00.000Z',
        updatedAt: '2026-07-13T04:00:00.000Z',
        job: { jobId: `job-${interviewId}`, title: `职位 ${interviewId}` },
        company: { companyId: `company-${interviewId}`, companyName: `企业 ${interviewId}` },
      })),
      pagination: {
        page,
        pageSize: 2,
        totalItems,
        totalPages: Math.ceil(totalItems / 2),
      },
    },
  };
}

function createApplicationPage(applicationIds: string[]): MiniappApplicationRecordPageDto {
  return {
    items: applicationIds.map((applicationId) => ({
      applicationId,
      status: 'submitted',
      submittedAt: '2026-07-13T04:00:00.000Z',
      updatedAt: '2026-07-13T04:00:00.000Z',
      job: { jobId: `job-${applicationId}`, jobGroupId: `group-${applicationId}`, title: `职位 ${applicationId}` },
      company: { companyId: `company-${applicationId}`, companyName: `企业 ${applicationId}` },
      resumeSnapshot: { resumeSnapshotId: `snapshot-${applicationId}`, resumeId: `resume-${applicationId}`, completion: { score: 100, missingItems: [] } },
    })),
    pagination: { page: 1, pageSize: 20, totalItems: applicationIds.length, totalPages: 1 },
  };
}

resetCreatedApplicationRecordsForTest();
mergeApplicationRecordsFromApi(
  mapMiniappApplicationRecordPage(createApplicationPage(['application-interview-1', 'application-record-2'])).items,
  { append: false },
);

const firstPage = mapMiniappInterviewListResponse(createPage(['interview-1', 'interview-2'], 1, 3));
assert.equal(firstPage.pagination.page, 1);
assert.equal(firstPage.pagination.pageSize, 2);
assert.equal(firstPage.pagination.totalItems, 3);
assert.equal(firstPage.pagination.hasMore, true);
mergeInterviewRecordsFromApi(firstPage.items, { append: false });
assert.deepEqual(getApplicationRecordData().applicationScene.items.map((item) => item.id), ['application-interview-1', 'application-record-2'], 'interview records must not create an additional application row');
assert.deepEqual(getApplicationRecordData().interviewScene.items.map((item) => item.id), ['application-interview-1'], 'interview tab must only filter application records that have interview progress');

const secondPage = mapMiniappInterviewListResponse(createPage(['interview-2', 'interview-3'], 2, 3));
assert.equal(secondPage.pagination.hasMore, false);
mergeInterviewRecordsFromApi(secondPage.items, { append: true });
assert.deepEqual(getApplicationRecordData().applicationScene.items.map((item) => item.id), ['application-interview-1', 'application-record-2'], 'interview pagination must not add a second source of visible records');

const emptyPage = mapMiniappInterviewListResponse(createPage([], 1, 0));
assert.equal(emptyPage.pagination.hasMore, false);

resetCreatedApplicationRecordsForTest();
mergeApplicationRecordsFromApi(
  mapMiniappApplicationRecordPage({
    items: ['application-earlier', 'application-latest'].map((applicationId, index) => ({
      applicationId,
      status: 'submitted',
      submittedAt: `2026-07-${10 + index}T04:00:00.000Z`,
      updatedAt: `2026-07-${10 + index}T04:00:00.000Z`,
      job: { jobId: 'job-shared', jobGroupId: 'group-shared', title: '同一职位' },
      company: { companyId: 'company-shared', companyName: '同一企业' },
      resumeSnapshot: { resumeSnapshotId: `snapshot-${applicationId}`, resumeId: `resume-${applicationId}`, completion: { score: 100, missingItems: [] } },
    })),
    pagination: { page: 1, pageSize: 20, totalItems: 2, totalPages: 1 },
  }).items,
  { append: false },
);
mergeInterviewRecordsFromApi(
  mapMiniappInterviewListResponse({
    success: true,
    data: {
      items: [
        {
          interviewId: 'interview-earlier', applicationId: 'application-earlier', status: 'pending_confirmation', statusHistory: [],
          createdAt: '2026-07-12T04:00:00.000Z', updatedAt: '2026-07-12T04:00:00.000Z',
          job: { jobId: 'job-shared', title: '同一职位' }, company: { companyId: 'company-shared', companyName: '同一企业' },
        },
        {
          interviewId: 'interview-latest', applicationId: 'application-latest', status: 'pending_confirmation', statusHistory: [],
          createdAt: '2026-07-13T04:00:00.000Z', updatedAt: '2026-07-13T04:00:00.000Z',
          job: { jobId: 'job-shared', title: '同一职位' }, company: { companyId: 'company-shared', companyName: '同一企业' },
        },
      ],
      pagination: { page: 1, pageSize: 20, totalItems: 2, totalPages: 1 },
    },
  }).items,
  { append: false },
);
const sharedJobRecordData = getApplicationRecordData();
assert.deepEqual(sharedJobRecordData.applicationScene.items.map((item) => item.id), ['application-latest']);
assert.deepEqual(sharedJobRecordData.interviewScene.items.map((item) => item.id), ['application-latest']);
assert.equal(sharedJobRecordData.applicationScene.items[0]?.interview?.interviewId, 'interview-latest');

const applicationReadFacadeSource = readFileSync(fileURLToPath(new URL('../src/adapters/application-read-facade.ts', import.meta.url)), 'utf8');
const recordCardSource = readFileSync(fileURLToPath(new URL('../src/components/records/RecordCard.vue', import.meta.url)), 'utf8');
assert.doesNotMatch(applicationReadFacadeSource, /fetchMiniappInterviews\(\)/, 'record first load and detail must not request an unbounded interview list');
assert.match(applicationReadFacadeSource, /matchedInterview[\s\S]*fetchMiniappInterviewDetail\(matchedInterview\.interviewId\)/, 'application detail must fetch one API-linked interview by id');
assert.doesNotMatch(recordCardSource, /RecordStatusSection|item\.interview|mode: 'application' \| 'interview'/, 'record list card must not render a separate interview record');

console.info('miniapp interview pagination readback verification passed');
