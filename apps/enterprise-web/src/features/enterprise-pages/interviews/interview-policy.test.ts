import assert from 'node:assert/strict';
import test from 'node:test';

import { getInterviewMethodLabel } from './interview-policy';

test('面试方式使用统一展示文案', () => {
  assert.equal(getInterviewMethodLabel('video'), '线上面试');
  assert.equal(getInterviewMethodLabel('phone'), '电话面试');
  assert.equal(getInterviewMethodLabel('onsite'), '现场面试');
});
