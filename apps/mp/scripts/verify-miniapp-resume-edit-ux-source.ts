import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const resumePageSource = readSource('src/pages/resume/index.vue');
const resumeEditSource = readSource('src/pages/resume/edit.vue');
const resumeEditViewSource = readSource('src/pages/resume/edit-view.ts');

assert.match(resumePageSource, /resume-page__profile[\s\S]*resume-page__profile-edit[\s\S]*>编辑<\/button>/, 'resume overview must keep a single top profile edit text button');
assert.doesNotMatch(resumePageSource, /<text class="ny-section-title">个人信息<\/text>/, 'resume overview must not render a duplicate personal-info card below the profile header');
assert.doesNotMatch(resumePageSource, /保存草稿|保存基础信息|resume-page__action-bar|resume-page__primary-action|resume-page__secondary-action/, 'resume overview must not regress to the old bottom action form layout');
assert.doesNotMatch(resumePageSource, /resume-page__input|<input|<textarea/, 'resume overview must stay card-driven and must not edit fields inline');
assert.doesNotMatch(resumePageSource, /resume-page__progress|完整度|投递前仍需补齐|附件简历|隐私说明|求职期望/, 'resume overview must stay MVP-scoped and decoupled from progress, attachment, privacy, and expectation editing');
assert.match(resumePageSource, /个人优势[\s\S]*工作经历[\s\S]*教育经历[\s\S]*技能/, 'resume overview must keep the frozen MVP resume cards');
assert.match(resumePageSource, /openResumeEditor\('basic'\)/, 'top profile edit action must open the basic info editor');
assert.match(resumePageSource, /openResumeEditor\('work', 'add'\)/, 'work experience card must expose add action');
assert.match(resumePageSource, /openResumeEditor\('education', 'add'\)/, 'education experience card must expose add action');
assert.match(resumePageSource, /resume-page__add-icon[\s\S]*align-items:\s*center[\s\S]*justify-content:\s*center/, 'add icon must stay visually centered');
assert.match(resumeEditSource, /from ['"]\.\/edit-view['"]/, 'resume edit page must source section titles, row config, and pending copy from the page-local view helper');
assert.match(resumeEditViewSource, /type ResumeEditSection = 'basic' \| 'advantage' \| 'work' \| 'education' \| 'skills'/, 'resume edit view helper must own section-driven MVP edit routes');
assert.match(resumeEditViewSource, /createResumeBasicRows[\s\S]*手机号只有在你主动与企业交换时[\s\S]*微信号只有在你主动与企业交换时/, 'resume edit view helper must own basic info rows and privacy helper copy');
assert.match(resumeEditViewSource, /workRows[\s\S]*公司名称[\s\S]*所在行业[\s\S]*在职时间[\s\S]*职位名称[\s\S]*工作内容/, 'resume edit view helper must own work experience field config');
assert.match(resumeEditViewSource, /educationRows[\s\S]*学校名称[\s\S]*学历[\s\S]*专业[\s\S]*在校时间/, 'resume edit view helper must own education field config');
assert.match(resumeEditViewSource, /getResumeEditPendingToast[\s\S]*编辑能力正在接入[\s\S]*getResumeEditSavePendingToast[\s\S]*保存能力正在接入/, 'resume edit view helper must own pending edit/save copy');
assert.match(resumeEditSource, /BottomActionBar[\s\S]*aria-label="简历编辑操作"[\s\S]*primary-text="保存"/, 'resume edit page must use the shared BottomActionBar for fixed save actions');
assert.match(resumeEditSource, /padding:[^;]*calc\(144rpx \+ env\(safe-area-inset-bottom\)\)/, 'resume edit content must reserve enough bottom padding for the fixed action bar');
assert.doesNotMatch(resumeEditSource, /resume-edit-page__actions|resume-edit-page__save|position:\s*fixed[\s\S]*bottom:\s*0/, 'resume edit page must not keep page-local bottom action bar styles');
assert.doesNotMatch(resumeEditSource, /titleMap|const workRows|const educationRows|手机号只有在你主动与企业交换时|保存能力正在接入/, 'resume edit page must not keep title maps, field config, or pending save copy inline');
assert.doesNotMatch(`${resumePageSource}\n${resumeEditSource}\n${resumeEditViewSource}`, /uni\.request|\/api\/v1|uni\.uploadFile/, 'resume edit surfaces must not call or compose API/upload paths directly');
assert.doesNotMatch(`${resumePageSource}\n${resumeEditSource}\n${resumeEditViewSource}`, /待 API 接入|API 完整接入|DTO|mock|fallback/, 'resume edit runtime copy must not expose engineering wording to users');
assert.doesNotMatch(`${resumePageSource}\n${resumeEditSource}\n${resumeEditViewSource}`, /pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单/, 'resume pages must not expose platform lead pool states');
assert.doesNotMatch(`${resumePageSource}\n${resumeEditSource}\n${resumeEditViewSource}`, /no_show|爽约|已爽约|上传成功|提交成功/, 'resume pages must not expose no-show or fake success wording');

console.info('miniapp resume edit ux source verification passed');
