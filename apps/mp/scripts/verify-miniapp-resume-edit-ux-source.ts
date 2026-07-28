import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const resumePageSource = readSource('src/subpackages/resume/index.vue');
const resumeEditSource = readSource('src/subpackages/resume/edit.vue');
const resumeEditViewSource = readSource('src/subpackages/resume/edit-view.ts');

assert.match(resumePageSource, /resume-page__profile[\s\S]*resume-page__profile-edit[\s\S]*>编辑<\/button>/, 'resume overview must keep the profile edit entry');
assert.doesNotMatch(resumePageSource, /resume-page__input|<input|<textarea/, 'resume overview must not edit fields inline');
assert.match(resumePageSource, /个人优势[\s\S]*工作经历[\s\S]*教育经历[\s\S]*技能/, 'resume overview must keep the current read-only resume sections');
assert.match(resumePageSource, /resume-page__profile[\s\S]*aria-label="编辑个人信息"[\s\S]*@tap="openResumeEditor\('basic'\)"[\s\S]*<EntityAvatar[\s\S]*@tap\.stop/, 'resume profile card must be a personal-info hot zone while avatar taps stay isolated');
assert.doesNotMatch(resumePageSource, /上传附件简历|附件简历/, 'resume overview must not render the removed attachment card');
assert.match(resumePageSource, /aria-label="新增工作经历"[\s\S]*@tap="openResumeEditor\('work', 'add'\)"/, 'work experience card must open the add form from its header');
assert.match(resumePageSource, /aria-label="新增教育经历"[\s\S]*@tap="openResumeEditor\('education', 'add'\)"/, 'education experience card must open the add form from its header');
assert.match(resumePageSource, /openResumeEditor\('work', 'edit', index\)/, 'work experience rows must open the indexed edit form');
assert.match(resumePageSource, /openResumeEditor\('education', 'edit', index\)/, 'education experience rows must open the indexed edit form');
assert.match(resumeEditSource, /requestedIndex[\s\S]*startEditExperience\(section\.value, requestedIndex\.value/, 'experience edit route must hydrate the requested record');
assert.match(resumePageSource, /function openJobExpectations[\s\S]*pages\/jobs\/expectations/, 'resume expectations must reuse the jobs expectations management page');
assert.doesNotMatch(resumePageSource, /resume-page__contacts|手机号待补充|微信待补充|个人优势待补充|工作经历待补充|教育经历待补充|技能待补充/, 'resume overview must not render redundant contact or empty helper copy');
assert.match(resumePageSource, /openResumeEditor\('basic'\)/, 'top profile edit action must open the basic info editor');
assert.match(resumePageSource, /openResumeEditor\('work', 'add'\)/, 'work experience card must expose add action');
assert.match(resumePageSource, /openResumeEditor\('education', 'add'\)/, 'education experience card must expose add action');
assert.match(resumePageSource, /resume-page__add-icon[\s\S]*align-items:\s*center[\s\S]*justify-content:\s*center/, 'add icon must stay visually centered');
assert.match(resumeEditSource, /normalizeResumeEditSection[\s\S]*saveCurrentResume/, 'resume edit page must keep section routing and adapter-backed saves');
assert.match(resumeEditSource, /微信号[\s\S]*basicForm\.wechat[\s\S]*maxlength="20"/, 'basic resume editor must expose the persisted wechat field with the enterprise length limit');
assert.match(resumeEditSource, /submitAndReturn[\s\S]*uni\.navigateBack/, 'resume form save must return through the actual navigation stack');
assert.match(resumeEditSource, /<picker mode="selector" :range="educationOptions"[\s\S]*setEducationDegree/, 'education experience degree must use the shared dictionary picker');
assert.doesNotMatch(resumeEditSource, /返回列表/, 'experience edit pages must not expose a redundant return-to-list action');
assert.match(resumeEditViewSource, /ResumeEditSection[\s\S]*attachment/, 'resume edit routes must include attachment management');
assert.match(resumeEditSource, /<BottomActionBar[\s\S]*简历编辑操作/, 'resume edit page must use the shared bottom action bar');
assert.doesNotMatch(resumeEditSource, /resume-edit-page__actions|resume-edit-page__save/, 'resume edit page must not keep a page-local action bar');
assert.doesNotMatch(`${resumePageSource}\n${resumeEditSource}`, /uni\.request|\/api\/v1|uni\.uploadFile/, 'resume surfaces must use adapter seams for API and file operations');

console.info('miniapp resume edit ux source verification passed');
