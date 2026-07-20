import assert from 'node:assert/strict';
import { BadRequestException } from '@nestjs/common';
import { parseMiniappRecordDateRange } from '../src/modules/apps/miniapp/record-date-filter';
import { buildCandidateApplicationReadWhere, buildCandidateInterviewReadWhere } from '../src/modules/domain/applications/resume-lead.prisma-mapper';

assert.deepEqual(parseMiniappRecordDateRange({ startDate: '2026-07-01', endDate: '2026-07-01' }), {
  startDate: '2026-07-01', endDate: '2026-07-01',
});
for (const query of [{ startDate: '2026-07-32' }, { startDate: '2026-07-02', endDate: '2026-07-01' }]) {
  assert.throws(() => parseMiniappRecordDateRange(query), (error) => {
    assert.equal(error instanceof BadRequestException, true);
    assert.equal((error as BadRequestException).getResponse().error.code, 'MINIAPP_RECORD_DATE_RANGE_INVALID');
    return true;
  });
}
const applicationWhere = buildCandidateApplicationReadWhere('user-1', { startDate: '2026-07-01', endDate: '2026-07-01' });
assert.equal(applicationWhere.userId, 'user-1');
assert.equal((applicationWhere.submittedAt as { gte: Date; lt: Date }).gte.toISOString(), '2026-07-01T00:00:00.000Z');
assert.equal((applicationWhere.submittedAt as { gte: Date; lt: Date }).lt.toISOString(), '2026-07-02T00:00:00.000Z');
const interviewWhere = buildCandidateInterviewReadWhere('user-1', { startDate: '2026-07-01', endDate: '2026-07-01' });
assert.equal(((interviewWhere.interviewTime as { lt: Date }).lt).toISOString(), '2026-07-02T00:00:00.000Z');
console.log('miniapp record date filter contract passed');
