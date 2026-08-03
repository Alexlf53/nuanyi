import assert from 'node:assert/strict';
import test from 'node:test';

import { InterviewStatus } from '@nuanyi/shared-kernel';

import { getInterviewActionDescriptors, getInterviewMethodLabel } from './interview-policy';

test('面试方式使用统一展示文案', () => {
  assert.equal(getInterviewMethodLabel('video'), '线上面试');
  assert.equal(getInterviewMethodLabel('phone'), '电话面试');
  assert.equal(getInterviewMethodLabel('onsite'), '现场面试');
});

test('面试操作遵循六状态契约', () => {
  assert.deepEqual(
    getInterviewActionDescriptors(InterviewStatus.Accepted).map((action) => action.key),
    ['cancel_invitation', 'mark_passed', 'mark_not_passed'],
  );
  assert.deepEqual(
    getInterviewActionDescriptors(InterviewStatus.Rejected).map((action) => action.key),
    ['reinvite'],
  );
  assert.deepEqual(getInterviewActionDescriptors(InterviewStatus.PendingConfirmation), []);
  assert.deepEqual(getInterviewActionDescriptors(InterviewStatus.Cancelled), []);
  assert.deepEqual(getInterviewActionDescriptors(InterviewStatus.Passed), []);
  assert.deepEqual(getInterviewActionDescriptors(InterviewStatus.NotPassed), []);
});
