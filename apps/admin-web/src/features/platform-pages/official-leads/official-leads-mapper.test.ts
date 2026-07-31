import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mapCompanyOnboardingLeadDetail, mapCompanyOnboardingLeadRow } from './official-leads-mapper';

const lead = {
  leadId: 'lead-1',
  identity: 'enterprise' as const,
  status: 'pending_assignment' as const,
  phone: '15900000540',
  companyName: '云南川金诺科技有限公司',
  createdAt: '2026-07-31T11:11:29.696Z',
  latestUpdatedAt: '2026-07-31T11:12:29.696Z',
};

describe('official lead display', () => {
  it('formats list and follow-record timestamps before rendering', () => {
    assert.equal(mapCompanyOnboardingLeadRow(lead).submittedAt, '2026-07-31 19:11:29');

    const detail = mapCompanyOnboardingLeadDetail({
      ...lead,
      followRecords: [{
        followId: 'follow-1',
        contactTarget: 'enterprise',
        contactResult: '已提交',
        operatorId: 'admin-1',
        createdAt: '2026-07-31T11:13:29.696Z',
      }],
    });

    assert.equal(detail.timeline[0].time, '2026-07-31 19:13:29');
  });
});
