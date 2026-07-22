import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mapMiniappResumeResponse } from '../src/adapters/miniapp-resume-mapper';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');
const mapperSource = read('src/adapters/miniapp-resume-mapper.ts');
const editSource = read('src/pages/resume/edit.vue');

const mapped = mapMiniappResumeResponse({
  success: true,
  data: {
    resumeId: 'resume-advantage',
    userId: 'candidate-advantage',
    basicInfo: { name: '候选人' },
    disabilityInfo: {},
    jobExpectations: [],
    experienceSummary: {
      educationExperiences: [],
      workExperiences: [{ company: '原公司', description: '工作经历描述不应成为个人优势' }],
      skills: []
    },
    personalAdvantage: '沟通耐心，学习能力强',
    accessibilityTags: [],
    attachments: [],
    updatedAt: '2026-07-22T00:00:00.000Z'
  }
});
assert.equal(mapped?.personalAdvantage, '沟通耐心，学习能力强');
assert.notEqual(mapped?.personalAdvantage, '工作经历描述不应成为个人优势');
assert.match(mapperSource, /personalAdvantage: firstText\(dto\.personalAdvantage\)/);
assert.doesNotMatch(mapperSource, /personalAdvantage: firstText\(workExperiences\[0\]\?\.description\)/);
assert.match(editSource, /submitSave\(\{ personalAdvantage: advantageForm\.value\.trim\(\) \}/);
assert.doesNotMatch(editSource, /个人优势暂不可保存/);
assert.doesNotMatch(editSource, /validateAdvantage\(\)/);

console.info('miniapp resume personal advantage persistence verification passed');
