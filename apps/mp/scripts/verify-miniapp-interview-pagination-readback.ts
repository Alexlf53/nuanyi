import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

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

resetCreatedApplicationRecordsForTest();
mergeApplicationRecordsFromApi([], { append: false });

const firstPage = mapMiniappInterviewListResponse(createPage(['interview-1', 'interview-2'], 1, 3));
assert.equal(firstPage.pagination.page, 1);
assert.equal(firstPage.pagination.pageSize, 2);
assert.equal(firstPage.pagination.totalItems, 3);
assert.equal(firstPage.pagination.hasMore, true);
mergeInterviewRecordsFromApi(firstPage.items, { append: false });
assert.deepEqual(getApplicationRecordData().interviewScene.items.map((item) => item.interview?.interviewId), ['interview-1', 'interview-2']);

const secondPage = mapMiniappInterviewListResponse(createPage(['interview-2', 'interview-3'], 2, 3));
assert.equal(secondPage.pagination.hasMore, false);
mergeInterviewRecordsFromApi(secondPage.items, { append: true });
assert.deepEqual(getApplicationRecordData().interviewScene.items.map((item) => item.interview?.interviewId), ['interview-1', 'interview-2', 'interview-3']);

const emptyPage = mapMiniappInterviewListResponse(createPage([], 1, 0));
assert.equal(emptyPage.pagination.hasMore, false);

const applicationReadFacadeSource = readFileSync(fileURLToPath(new URL('../src/adapters/application-read-facade.ts', import.meta.url)), 'utf8');
assert.doesNotMatch(applicationReadFacadeSource, /fetchMiniappInterviews\(\)/, 'record first load and detail must not request an unbounded interview list');
assert.match(applicationReadFacadeSource, /matchedInterview[\s\S]*fetchMiniappInterviewDetail\(matchedInterview\.interviewId\)/, 'application detail must fetch one API-linked interview by id');

console.info('miniapp interview pagination readback verification passed');
