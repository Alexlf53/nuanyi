import assert from 'node:assert/strict';
import test from 'node:test';

import { ApplicationStatus } from '@nuanyi/shared-kernel';

import { resolveDeliveryAvailableActions } from './delivery-mapper';

test('已查看投递只返回可操作动作时仍可映射详情状态', () => {
  const actions = resolveDeliveryAvailableActions([
    { action: 'mark_not_suitable', enabled: true },
    { action: 'invite_interview', enabled: true },
  ], ApplicationStatus.Viewed);

  assert.deepEqual(actions, {
    mark_viewed: { enabled: false, reason: '仅待查看投递可标记为已查看' },
    mark_not_suitable: { enabled: true },
    cancel: { enabled: false, reason: '当前状态不可执行该动作' },
    invite_interview: { enabled: true },
  });
});
