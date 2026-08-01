import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mapFollowRecords } from './lead-pool-mapper';

describe('application lead follow records', () => {
  it('uses the formal operator name in the processing record display model', () => {
    const [record] = mapFollowRecords([{
      followId: 'follow-1',
      contactTarget: 'candidate',
      contactResult: 'follow_recorded',
      demandTags: [],
      operatorName: '张三',
      createdAt: '2026-08-01T08:00:00.000Z',
    }]);

    assert.equal(record.operator, '张三');
  });
});
