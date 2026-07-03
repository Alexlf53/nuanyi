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
const applicationCheckSource = readSource('src/pages/applications/check.vue');
const applicationDetailSource = readSource('src/pages/applications/detail.vue');
const applicationDetailViewSource = readSource('src/pages/applications/application-detail-view.ts');
const applicationInterviewSectionSource = readSource('src/components/applications/ApplicationInterviewSection.vue');
const recordsPageSource = readSource('src/pages/records/index.vue');
const recordCardSource = readSource('src/components/records/RecordCard.vue');
const messagesPageSource = readSource('src/pages/messages/index.vue');
const messagePanelSource = readSource('src/components/MessagePanel.vue');
const applicationAdapterSource = readSource('src/adapters/application-adapter.ts');
const interviewAdapterSource = readSource('src/adapters/interview-adapter.ts');
const interviewStatusSource = readSource('src/adapters/miniapp-interview-status.ts');
const resumeAdapterSource = readSource('src/adapters/resume-adapter.ts');

const pageAndComponentSource = [
  resumePageSource,
  resumeEditSource,
  resumeEditViewSource,
  applicationCheckSource,
  applicationDetailSource,
  applicationDetailViewSource,
  applicationInterviewSectionSource,
  recordsPageSource,
  recordCardSource,
  messagesPageSource,
  messagePanelSource
].join('\n');

const adapterSource = [
  applicationAdapterSource,
  interviewAdapterSource,
  interviewStatusSource,
  resumeAdapterSource
].join('\n');

assert.doesNotMatch(pageAndComponentSource, /uni\.request|\/api\/v1/, 'miniapp MVP pages/components must not call or compose API paths directly');
assert.doesNotMatch(pageAndComponentSource, /pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单/, 'miniapp MVP pages/components must not expose platform lead pool states');
assert.doesNotMatch(`${pageAndComponentSource}\n${adapterSource}`, /no_show|爽约|已爽约/, 'miniapp MVP must not expose no-show wording');
assert.doesNotMatch(resumePageSource, /保存草稿|保存基础信息|resume-page__action-bar|resume-page__input|<input|<textarea|完整度|附件简历|隐私说明|求职期望/, 'resume overview must stay frozen as card-driven MVP view');
assert.match(resumePageSource, /resume-page__profile-edit[\s\S]*>编辑<\/button>/, 'resume overview must keep top text edit button');
assert.match(resumePageSource, /个人优势[\s\S]*工作经历[\s\S]*教育经历[\s\S]*技能/, 'resume overview must keep approved MVP sections');
assert.match(resumeEditSource, /section === 'basic'[\s\S]*section === 'advantage'[\s\S]*sectionRows/, 'resume edit page must stay section-driven through the page-local view helper');
assert.match(resumeEditViewSource, /type ResumeEditSection = 'basic' \| 'advantage' \| 'work' \| 'education' \| 'skills'[\s\S]*workRows[\s\S]*educationRows[\s\S]*技能标签/, 'resume edit view helper must keep the frozen MVP section and field set');
assert.match(resumeEditSource, /BottomActionBar[\s\S]*aria-label="简历编辑操作"[\s\S]*primary-text="保存"/, 'resume edit bottom action bar must use the shared fixed action component');
assert.match(resumeEditSource, /padding:[^;]*calc\(144rpx \+ env\(safe-area-inset-bottom\)\)/, 'resume edit content must reserve bottom padding so fixed actions do not cover fields');
assert.match(applicationDetailSource, /actionSubmitting[\s\S]*await refreshApplicationDetail/, 'interview actions must prevent duplicate submit and refresh read data');
assert.match(applicationInterviewSectionSource, /application\.interview\.status === ['"]pending_confirmation['"]/, 'interview action buttons must only render for pending confirmation');
assert.match(applicationInterviewSectionSource, /:disabled="Boolean\(actionSubmitting\)"/, 'interview action buttons must disable while submitting');
assert.match(applicationInterviewSectionSource, /当前状态不需要你确认操作/, 'non-pending interview states must render user-facing explanation instead of fake action buttons');
assert.match(applicationDetailSource, /正在同步面试进展[\s\S]*面试详情暂时没有同步成功/, 'application detail must keep Chinese loading and error copy for interview smoke');
assert.match(recordsPageSource, /同步完成后会更新投递记录和面试 tab[\s\S]*暂未收到面试安排/, 'records page must keep Chinese loading and empty copy for final smoke');
assert.match(interviewStatusSource, /pending_confirmation[\s\S]*accepted[\s\S]*rejected[\s\S]*cancelled[\s\S]*expired[\s\S]*pending_interview[\s\S]*completed[\s\S]*passed[\s\S]*not_passed/, 'interview status helper must keep the frozen nine-state display set');
assert.match(recordsPageSource, /不会展示平台线索处理状态/, 'records page must explicitly keep platform lead pool states out of user copy');
assert.match(recordCardSource, /item\.interview\.statusView\.label[\s\S]*item\.interview\.statusView\.description/, 'record cards must display candidate-facing interview status view');
assert.doesNotMatch(messagesPageSource, /已读成功|markRead|readMessage/, 'messages page must not fake message read state');

console.info('miniapp resume MVP freeze source verification passed');
