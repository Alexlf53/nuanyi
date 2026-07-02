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
const resumePageSource = readSource('src/pages/resume/index.vue');
const resumeEditSource = readSource('src/pages/resume/edit.vue');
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
assert.doesNotMatch(resumePageSource, /resume-page__progress|保存基础信息|求职期望|附件简历|隐私说明/, 'resume overview must stay card-driven and decoupled from expectation/attachment editing');
assert.match(resumePageSource, /个人优势[\s\S]*工作经历[\s\S]*教育经历[\s\S]*技能/, 'resume overview must expose the approved card sections');
assert.match(resumePageSource, /openResumeEditor\('work', 'add'\)/, 'work experience card must expose add action');
assert.match(resumePageSource, /openResumeEditor\('education', 'add'\)/, 'education experience card must expose add action');

console.info('miniapp resume api source verification passed');
