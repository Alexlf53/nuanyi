import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import {
  canSelectEnterpriseJobForBatchPublish,
  getEnterpriseJobBatchPublishJobIds,
  getEnterpriseJobBatchPublishResultMessage,
} from '../jobs-management-board.config';
import { buildEnterpriseJobBatchPublishRequest } from './job-actions';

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

describe('enterprise jobs batch publish request', () => {
  it('uses the job ids captured when opening the confirmation dialog', () => {
    const jobIds = getEnterpriseJobBatchPublishJobIds([
      { jobId: 'job-1' },
      { jobId: 'job-2' },
    ]);

    assert.deepEqual(
      buildEnterpriseJobBatchPublishRequest(jobIds),
      {
        path: '/enterprise/jobs/batch-publish',
        method: 'POST',
        body: { jobIds: ['job-1', 'job-2'] },
      },
    );
  });
});

describe('enterprise jobs batch publish result', () => {
  it('summarizes every returned item when all jobs publish successfully', () => {
    assert.deepEqual(
      getEnterpriseJobBatchPublishResultMessage([
        { jobId: 'job-1', success: true },
        { jobId: 'job-2', success: true },
      ]),
      { type: 'success', content: '已批量上架 2 个职位。' },
    );
  });

  it('summarizes failed job ids from the formal per-item response', () => {
    assert.deepEqual(
      getEnterpriseJobBatchPublishResultMessage([
        { jobId: 'job-1', success: true },
        { jobId: 'job-2', success: false, error: { code: 'JOB_NOT_PUBLISHABLE', message: '职位不可上架' } },
      ]),
      { type: 'warning', content: '批量上架完成：成功 1 个，失败 1 个（job-2）。' },
    );
  });
});
