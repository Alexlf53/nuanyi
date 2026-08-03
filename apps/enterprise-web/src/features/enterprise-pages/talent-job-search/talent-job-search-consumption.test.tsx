import assert from 'node:assert/strict';
import test from 'node:test';
import type { EnterpriseCandidateByJobListResponseDto } from '@nuanyi/shared-kernel';

import { buildTalentJobSearchQuery, toTalentJobSearchResult } from './talent-job-search-api';

const response: EnterpriseCandidateByJobListResponseDto = {
  items: [{
    candidateId: 'candidate-1',
    candidateName: '李明',
    highestEducation: '本科',
    workYears: '3年',
    expectedSalary: '8000-10000元',
    city: '杭州',
    matchScore: 92,
    matchType: 'exact_leaf',
    updatedAt: '2026-07-31T10:00:00.000Z',
  }, {
    candidateId: 'candidate-2',
    matchType: 'same_level_2',
    updatedAt: '2026-07-31T09:00:00.000Z',
  }, {
    candidateId: 'candidate-3',
    matchType: 'same_level_1',
    updatedAt: '2026-07-31T08:00:00.000Z',
  }],
  pagination: { page: 1, pageSize: 10, totalItems: 3, totalPages: 1 },
  jobOptions: [{
    jobId: 'job-1',
    title: '客服专员',
    jobCatalogLeafId: 'catalog-3',
    jobCatalogLevel1Name: '客户服务',
    jobCatalogLevel2Name: '客服支持',
    standardJobCode: '411001',
    standardJobName: '客服专员',
    updatedAt: '2026-07-31T10:00:00.000Z',
  }],
  selectedJobIds: ['job-1'],
  activeSort: 'match',
};

test('职位人才推荐保留服务端目录职位选项和相关度顺序', () => {
  const result = toTalentJobSearchResult(response);

  assert.deepEqual(result.items.map((item) => item.matchType), ['exact_leaf', 'same_level_2', 'same_level_1']);
  assert.deepEqual(result.jobOptions, response.jobOptions);
  assert.equal(result.jobOptions[0]?.jobCatalogLeafId, 'catalog-3');
  assert.equal(result.jobOptions[0]?.standardJobCode, '411001');
});

test('职位人才推荐为多选职位生成重复 query 参数', () => {
  const params = buildTalentJobSearchQuery({
    jobIds: ['job-1', 'job-2'],
    keyword: '客服',
    sort: 'match',
    page: 1,
    pageSize: 10,
  });

  assert.deepEqual(params.getAll('jobIds'), ['job-1', 'job-2']);
  assert.equal(params.get('keyword'), '客服');
});
