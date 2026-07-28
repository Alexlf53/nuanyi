import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const resumeApiSource = readSource('src/adapters/miniapp-resume-api.ts');
const resumeAdapterSource = readSource('src/adapters/resume-adapter.ts');
const resumeMapperSource = readSource('src/adapters/miniapp-resume-mapper.ts');
const resumePageSource = readSource('src/subpackages/resume/index.vue');
const resumeEditSource = readSource('src/subpackages/resume/edit.vue');
const profilePageSource = readSource('src/pages/profile/index.vue');
const pagesSource = readSource('src/pages.json');

assert.match(resumeApiSource, /\/api\/v1\/miniapp\/resume\/current/, 'resume adapter must call current miniapp resume API');
assert.match(resumeApiSource, /method:\s*['"]PUT['"]/, 'resume adapter must support saving through PUT');
assert.match(resumeAdapterSource, /fetchMiniappCurrentResume[\s\S]*saveMiniappCurrentResume/, 'resume facade must expose current resume read/write through adapter');
assert.match(resumeMapperSource, /completion\.score/, 'resume mapper must consume completion.score');
assert.match(resumeMapperSource, /completion\.missingItems/, 'resume mapper must consume completion.missingItems');
assert.match(pagesSource, /pages\/resume\/index/, 'resume page must be registered in pages.json');
assert.match(pagesSource, /pages\/resume\/edit/, 'resume edit page must be registered in pages.json');
assert.doesNotMatch(resumePageSource, /uni\.request/, 'resume page must not call uni.request directly');
assert.doesNotMatch(resumeEditSource, /uni\.request/, 'resume edit page must not call uni.request directly');
assert.doesNotMatch(profilePageSource, /uni\.request/, 'profile page must not call uni.request directly');
assert.doesNotMatch(resumePageSource, /pending_assignment|pending_follow|following|completed|待分配|待跟进|跟进中|已完单/, 'resume page must not display platform lead pool states');
assert.doesNotMatch(resumeApiSource, /leadStatus/, 'resume adapter must not couple current resume to platform lead pool status');
assert.doesNotMatch(resumePageSource, /uploadToken|uploadUrl|uni\.request|mpRequest/, 'resume overview must stay decoupled from attachment upload transport');
assert.match(resumePageSource, /个人优势[\s\S]*工作经历[\s\S]*教育经历[\s\S]*技能/, 'resume overview must expose the approved card sections');
assert.match(resumePageSource, /openResumeEditor\('work', 'add'\)/, 'work experience card must expose add action');
assert.match(resumePageSource, /openResumeEditor\('education', 'add'\)/, 'education experience card must expose add action');
assert.match(resumeEditSource, /readMiniappSessionMobile\(\)/, 'resume basic editor must use the registered mobile only when resume mobile is absent');
assert.match(resumeEditSource, /出生年月/, 'resume basic editor must label the field as birth year and month');
assert.match(resumeEditSource, /picker mode="selector"[\s\S]*genderOptions/, 'gender must use the dictionary-backed wheel picker');
assert.match(resumeEditSource, /picker mode="selector"[\s\S]*workYearsOptions/, 'work years must use the shared dictionary-backed wheel picker');
assert.match(resumeEditSource, /picker mode="selector"[\s\S]*educationOptions/, 'education must use the shared dictionary-backed wheel picker');
assert.match(resumeEditSource, /picker mode="date" fields="month"/, 'birth year and month must use the native month wheel picker');
assert.doesNotMatch(resumeEditSource, /basicForm\.birthMonth = [^;]*defaultBirthMonth|basicForm\.workYears = [^;]*\|\| '3-5年'|basicForm\.highestEducation = [^;]*\|\| '高中'/, 'resume editor must not persist picker defaults before the user chooses a value');
assert.doesNotMatch(resumeEditSource, /completionText|当前完成度/, 'basic editor must not show the redundant completion hint');
assert.match(resumeEditSource, /\.resume-edit-page__input[\s\S]*min-height: 88rpx[\s\S]*height: 88rpx/, 'resume inputs and picker values must reserve a full readable control height');

console.info('miniapp resume api source verification passed');
