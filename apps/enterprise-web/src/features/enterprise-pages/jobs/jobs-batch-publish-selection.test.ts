import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { canSelectEnterpriseJobForBatchPublish } from '../jobs-management-board.config';

describe('enterprise jobs batch publish selection', () => {
  it('selects only rows with the existing publish action and permission', () => {
    assert.equal(
      canSelectEnterpriseJobForBatchPublish(
        {
          auditStatus: 'approved',
          publishStatus: 'not_published',
          availableActions: ['view', 'publish'],
        },
        [EnterprisePermissionCode.JobPublish],
      ),
      true,
    );
    assert.equal(
      canSelectEnterpriseJobForBatchPublish(
        {
          auditStatus: 'platform_pending',
          publishStatus: 'not_published',
          availableActions: ['view'],
        },
        [EnterprisePermissionCode.JobPublish],
      ),
      false,
    );
    assert.equal(
      canSelectEnterpriseJobForBatchPublish(
        {
          auditStatus: 'approved',
          publishStatus: 'not_published',
          availableActions: ['view', 'publish'],
        },
        [EnterprisePermissionCode.JobView],
      ),
      false,
    );
  });
});
