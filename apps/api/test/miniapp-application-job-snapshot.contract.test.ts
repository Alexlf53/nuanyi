import assert from 'node:assert/strict';
import {
  toMiniappApplicationDetail,
  toMiniappApplicationListItem,
} from '../src/modules/apps/resume-lead.mapper';
import { createDomain } from './support/resume-lead-test-support';

function runMiniappApplicationJobSnapshotContract() {
  const domain = createDomain();
  const application = domain.listCandidateApplications({ userId: 'user-demo-1' })[0];

  assert.ok(application);

  const listItem = toMiniappApplicationListItem(application);
  const detail = toMiniappApplicationDetail(application);

  assert.equal(listItem.job.jobId, application.jobId);
  assert.equal(listItem.job.salaryMin, application.jobSnapshot.salaryMin);
  assert.deepEqual(listItem.job.benefits, application.jobSnapshot.benefits);
  assert.equal(detail.job.address, application.jobSnapshot.address);
  assert.equal(detail.job.updatedAt, application.jobSnapshot.updatedAt);
}

runMiniappApplicationJobSnapshotContract();
console.log('miniapp application job snapshot contract passed');
