import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mapMiniappResumeResponse } from '../src/adapters/miniapp-resume-mapper';
import { mapMiniappJob } from '../src/adapters/miniapp-job-mapper';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');
const resumeEdit = read('src/pages/resume/edit.vue');
const resumePage = read('src/pages/resume/index.vue');
const jobCard = read('src/components/JobCard.vue');
const jobDetail = read('src/pages/jobs/detail.vue');
const resume = mapMiniappResumeResponse({
  success: true,
  data: {
    resumeId: 'resume-fields',
    userId: 'candidate-fields',
    basicInfo: { name: '候选人', birthMonth: '1990-01' },
    disabilityInfo: {},
    jobExpectations: [{ expectationId: 'expectation-fields', title: '客服', cities: ['杭州', '宁波'], industries: [] }],
    experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
    accessibilityTags: [],
    attachments: [],
    updatedAt: '2026-07-22T00:00:00.000Z'
  }
});

assert.equal(resume?.basicInfo.birthMonth, '1990-01');
assert.equal(resume?.basicInfo.ageText, '36岁');
assert.deepEqual(resume?.expectation?.cities, ['杭州', '宁波']);
assert.match(resumeEdit, /basicForm\.birthMonth/);
assert.match(resumeEdit, /birthMonth: basicForm\.birthMonth\.trim\(\) \|\| undefined/);
assert.match(resumeEdit, /expectationForm\.city = currentResume\?\.expectation\?\.cities\?\.join\('、'\)/);
assert.match(resumeEdit, /cities: parseMultilineList\(expectationForm\.city\)/);
assert.match(resumePage, /expectation\.cities\.join\('、'\)/);

const sameTitle = mapMiniappJob({ id: 'same-title', title: '客服', standardJobName: '客服', salaryMonths: 13 });
assert.equal(sameTitle.standardJobName, undefined);
assert.equal(sameTitle.salaryMonths, 13);
const distinctTitle = mapMiniappJob({ id: 'distinct-title', title: '高级客服主管', standardJobName: '客服主管', salaryMonths: 12 });
assert.equal(distinctTitle.standardJobName, '客服主管');
assert.equal(distinctTitle.salaryMonths, 12);
assert.match(jobCard, /job\.salaryMonths/);
assert.match(jobCard, /job\.standardJobName/);
assert.match(jobDetail, /jobDetail\.salaryMonths/);
assert.match(jobDetail, /jobDetail\.standardJobName/);

console.info('miniapp field coverage closeout verification passed');
