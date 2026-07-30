import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AuditStatus, PlatformPermissionCode } from '@nuanyi/shared-kernel';
import {
  canSelectJobForBatchApprove,
} from './job-audit-api';
import { buildJobAuditBatchApproveRequest } from './job-audit-client';
import {
  canSelectDisabilityCertificationForBatchApprove,
} from './disability-certification-audit-api';
import { buildDisabilityCertificationAuditBatchApproveRequest } from './disability-certification-audit-client';

const reviewSession = { permissions: [PlatformPermissionCode.AuditReview] };

describe('admin job audit batch approve', () => {
  it('selects only rows eligible for the existing review action', () => {
    assert.equal(
      canSelectJobForBatchApprove({ auditStatus: AuditStatus.PlatformPending }, reviewSession),
      true,
    );
    assert.equal(
      canSelectJobForBatchApprove({ auditStatus: AuditStatus.Approved }, reviewSession),
      false,
    );
    assert.equal(
      canSelectJobForBatchApprove({ auditStatus: AuditStatus.PlatformPending }, { permissions: [] }),
      false,
    );
  });

  it('uses the formal single batch approve route and task id payload', () => {
    assert.deepEqual(buildJobAuditBatchApproveRequest(['job-audit-1', 'job-audit-2']), {
      path: '/api/v1/admin/job-posting-audit-tasks/batch-approve',
      init: {
        method: 'POST',
        body: JSON.stringify({ taskIds: ['job-audit-1', 'job-audit-2'] }),
      },
    });
  });
});

describe('admin disability certification audit batch approve', () => {
  it('selects only rows eligible for the existing review action', () => {
    assert.equal(
      canSelectDisabilityCertificationForBatchApprove({ key: 'certification-1', status: 'pending_review' }, reviewSession),
      true,
    );
    assert.equal(
      canSelectDisabilityCertificationForBatchApprove({ key: 'certification-1', status: 'approved' }, reviewSession),
      false,
    );
    assert.equal(
      canSelectDisabilityCertificationForBatchApprove({ key: 'certification-1', status: 'pending_review' }, { permissions: [] }),
      false,
    );
  });

  it('uses the formal single batch approve route and task id payload', () => {
    assert.deepEqual(buildDisabilityCertificationAuditBatchApproveRequest(['certification-audit-1']), {
      path: '/api/v1/admin/disability-certification-audit-tasks/batch-approve',
      init: {
        method: 'POST',
        body: JSON.stringify({ taskIds: ['certification-audit-1'] }),
      },
    });
  });
});
