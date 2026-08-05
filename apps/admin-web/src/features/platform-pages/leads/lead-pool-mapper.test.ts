import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ApplicationStatus, DeliveryLeadStatus } from '@nuanyi/shared-kernel';
import type { ApplicationLeadDto } from './lead-pool-contract';
import { mapApplicationLeadForDisplay } from './lead-pool-mapper';

describe('application lead mapper', () => {
  it('uses the formal API status and source fields', () => {
    const lead: ApplicationLeadDto = {
      leadId: 'lead-1',
      applicationId: 'application-1',
      source: 'candidate_apply',
      candidate: { userId: 'user-1', name: '张三', mobileMasked: '138****8000' },
      company: { companyId: 'company-1', companyName: '暖益科技' },
      job: { jobId: 'job-1', title: 'Java 工程师' },
      applicationStatus: ApplicationStatus.Submitted,
      leadStatus: DeliveryLeadStatus.PendingAssignment,
      statusStartedAt: '2026-08-05T08:00:00.000Z',
      statusDurationDays: 0,
      priority: 'normal',
      latestUpdatedAt: '2026-08-05T08:00:00.000Z',
      createdAt: '2026-08-05T08:00:00.000Z',
    };

    const detail = mapApplicationLeadForDisplay(lead);

    assert.equal(detail.source, 'candidate_apply');
    assert.equal(detail.leadStatus, 'pending_assignment');
    assert.equal(detail.applicationStatus, ApplicationStatus.Submitted);
  });
});
