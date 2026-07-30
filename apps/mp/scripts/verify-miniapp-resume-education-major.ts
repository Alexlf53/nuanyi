import assert from 'node:assert/strict';
import { createResumeExperienceEditor, requiresEducationMajor } from '../src/pages/resume/edit-experience.ts';

assert.equal(requiresEducationMajor('中专'), false);
assert.equal(requiresEducationMajor('大专'), true);
assert.equal(requiresEducationMajor('本科'), true);
assert.equal(requiresEducationMajor('硕士'), true);
assert.equal(requiresEducationMajor('博士'), true);

const editor = createResumeExperienceEditor();
editor.educationDraft.school = '杭州职业技术学院';
editor.educationDraft.degree = '本科';
editor.educationDraft.major = '计算机科学与技术';
editor.educationDraft.startMonth = '2020-09';
editor.educationDraft.endMonth = '2024-06';

const items: Array<{ school: string; degree: '本科'; major: string; startMonth: string; endMonth: string }> = [];
editor.applyEducationDraft(items);
assert.deepEqual(items, [{
  school: '杭州职业技术学院',
  degree: '本科',
  major: '计算机科学与技术',
  startMonth: '2020-09',
  endMonth: '2024-06',
}]);

console.info('miniapp resume education major verification passed');
