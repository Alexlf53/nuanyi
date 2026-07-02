import assert from 'node:assert/strict';
import {
  createApplicationRecordFromCreated
} from '../src/adapters/miniapp-application-record-mapper.ts';
import type { ApplicationCreateViewModel, JobSummary } from '../src/types/models.ts';

const created: ApplicationCreateViewModel = {
  applicationId: 'application-new',
  statusText: '投递成功',
  submittedAt: '2026-07-02T02:10:00.000Z',
  jobId: 'job-demo-1',
  jobTitle: '客服专员',
  companyId: 'company-demo-1',
  companyName: '暖益科技有限公司',
  resumeSnapshotId: 'snapshot-new',
  resumeSnapshotCompletion: {
    score: 86,
    missingItems: ['workExperienceOrEducation']
  }
};

const job: Pick<JobSummary, 'id' | 'title' | 'salaryRange' | 'companyName' | 'workDistrict'> = {
  id: 'job-demo-1',
  title: '客服专员',
  salaryRange: '面议',
  companyName: '暖益科技有限公司',
  workDistrict: '西湖区'
};

const record = createApplicationRecordFromCreated(created, job);
assert.equal(record.id, 'application-new');
assert.equal(record.statusText, '已投递');
assert.equal(record.statusTone, 'info');
assert.equal(record.job.salaryRange, '面议');
assert.equal(record.job.workDistrict, '西湖区');
assert.equal(record.timeline[0]?.statusText, '已投递');
assert.match(record.timeline[0]?.remark ?? '', /投递成功/);
assert.match(record.timeline[1]?.remark ?? '', /86%/);
assert.equal(record.interview, undefined);
assert.equal('leadStatus' in record, false);
assert.equal('leadId' in record, false);

console.info('miniapp application record refresh verification passed');
