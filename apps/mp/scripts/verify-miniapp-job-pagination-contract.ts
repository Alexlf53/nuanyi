import { strict as assert } from 'node:assert';
import {
  mapMiniappJobListPageResponse,
  type MiniappJobListResponse,
} from '../src/adapters/miniapp-job-mapper';

const response = {
  items: [{ id: 'job-1', title: '产品经理', publicationState: 'published' }],
  pagination: {
    page: 1,
    pageSize: 20,
    totalItems: 6,
    totalPages: 1,
  },
} as unknown as MiniappJobListResponse;

const result = mapMiniappJobListPageResponse(response);

assert.equal(result.items.length, 1);
assert.deepEqual(result.pagination, {
  page: 1,
  pageSize: 20,
  totalItems: 6,
  totalPages: 1,
  hasMore: false,
});

console.log('miniapp job pagination contract verified');
