import assert from 'node:assert/strict';
import {
  createApplicationRecordFromCreated
} from '../src/adapters/miniapp-application-record-mapper.ts';
import type { ApplicationCreateViewModel, MiniappApplicationCreateResultDto } from '../src/adapters/miniapp-application-mapper.ts';

const job: MiniappApplicationCreateResultDto['job'] = {
  jobId: 'job-demo-1',
  title: '客服专员',
  companyId: 'company-demo-1',
  companyName: '暖益科技有限公司',
  salaryMode: 'negotiable',
  headcount: 1,
  experienceRequirement: '不限',
  educationRequirement: '不限',
  tags: [],
  accessibilityTags: [],
  benefits: [],
  description: '负责客户服务。',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  address: '西湖区文三路',
  latitude: 30.2741,
  longitude: 120.1551,
  coordinateSystem: 'BD-09',
  publishedAt: '2026-07-02T02:10:00.000Z',
  updatedAt: '2026-07-02T02:10:00.000Z',
};

const created: ApplicationCreateViewModel = {
  applicationId: 'application-new',
  statusText: '投递成功',
  submittedAt: '2026-07-02T02:10:00.000Z',
  jobId: 'job-demo-1',
  jobTitle: '客服专员',
  companyId: 'company-demo-1',
  companyName: '暖益科技有限公司',
  job,
  resumeSnapshotId: 'snapshot-new',
  resumeSnapshotCompletion: {
    score: 86,
    missingItems: ['workExperienceOrEducation']
  }
};

const record = createApplicationRecordFromCreated(created);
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
