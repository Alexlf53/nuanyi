import assert from 'node:assert/strict';
import {
  mapMiniappApplicationCreateResponse,
  mapMiniappApplicationPrecheckResponse,
  type MiniappApplicationCreateResultDto,
  type MiniappApplicationPrecheckResultDto
} from '../src/adapters/miniapp-application-mapper.ts';

const blockedPrecheck: MiniappApplicationPrecheckResultDto = {
  canApply: false,
  jobId: 'job-demo-1',
  jobTitle: '客服专员',
  companyId: 'company-demo-1',
  companyName: '暖益科技有限公司',
  resumeId: 'resume-current',
  resumeCompletion: {
    score: 72,
    missingItems: ['name', 'workExperienceOrEducation']
  },
  blockReasons: ['resume_incomplete'],
  existingApplicationId: undefined
};

const blockedViewModel = mapMiniappApplicationPrecheckResponse({ success: true, data: blockedPrecheck });
assert.equal(blockedViewModel?.canApply, false);
assert.equal(blockedViewModel?.jobTitle, '客服专员');
assert.equal(blockedViewModel?.resumeCompletion.score, 72);
assert.deepEqual(blockedViewModel?.blockMessages, ['简历不完整']);
assert.deepEqual(blockedViewModel?.resumeCompletion.missingItems, ['name', 'workExperienceOrEducation']);

const duplicateViewModel = mapMiniappApplicationPrecheckResponse({
  success: true,
  data: {
    ...blockedPrecheck,
    blockReasons: ['duplicate_application'],
    existingApplicationId: 'application-existing'
  }
});
assert.deepEqual(duplicateViewModel?.blockMessages, ['已投递']);
assert.equal(duplicateViewModel?.existingApplicationId, 'application-existing');

const readyViewModel = mapMiniappApplicationPrecheckResponse({
  success: true,
  data: {
    ...blockedPrecheck,
    canApply: true,
    resumeCompletion: {
      score: 100,
      missingItems: []
    },
    blockReasons: []
  }
});
assert.equal(readyViewModel?.canApply, true);
assert.deepEqual(readyViewModel?.blockMessages, []);

const createResult: MiniappApplicationCreateResultDto = {
  applicationId: 'application-created',
  leadId: 'lead-created',
  status: 'submitted',
  leadStatus: 'pending_assignment',
  submittedAt: '2026-07-02T01:00:00.000Z',
  job: {
    jobId: 'job-demo-1',
    jobGroupId: 'job-group-1',
    title: '客服专员'
  },
  company: {
    companyId: 'company-demo-1',
    companyName: '暖益科技有限公司'
  },
  resumeSnapshot: {
    resumeSnapshotId: 'snapshot-1',
    resumeId: 'resume-current',
    completion: {
      score: 100,
      missingItems: []
    }
  }
};

const createdViewModel = mapMiniappApplicationCreateResponse({ success: true, data: createResult });
assert.equal(createdViewModel?.applicationId, 'application-created');
assert.equal(createdViewModel?.statusText, '投递成功');
assert.equal(createdViewModel?.jobTitle, '客服专员');
assert.equal(createdViewModel?.companyName, '暖益科技有限公司');
assert.equal(createdViewModel?.resumeSnapshotCompletion.score, 100);
assert.equal('leadStatus' in (createdViewModel ?? {}), false);
assert.equal('leadId' in (createdViewModel ?? {}), false);

assert.equal(mapMiniappApplicationPrecheckResponse({ success: false, data: blockedPrecheck }), undefined);
assert.equal(mapMiniappApplicationCreateResponse({ success: false, data: createResult }), undefined);

console.info('miniapp application api mapper verification passed');
