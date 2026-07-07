import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const bottomActionBarSource = readSource('src/components/BottomActionBar.vue');
const resumeEditSource = readSource('src/pages/resume/edit.vue');
const jobDetailSource = readSource('src/pages/jobs/detail.vue');
const applicationCheckSource = readSource('src/pages/applications/check.vue');
const certificationPageSource = readSource('src/pages/certification/disability.vue');
const certificationMaterialStatePanelSource = readSource('src/components/certification/CertificationMaterialStatePanel.vue');
const certificationProgressPanelSource = readSource('src/components/certification/CertificationProgressPanel.vue');
const certificationStatusHeroSource = readSource('src/components/certification/CertificationStatusHero.vue');
const statusBadgeSource = readSource('src/components/StatusBadge.vue');

const migratedPageSource = [resumeEditSource, jobDetailSource, applicationCheckSource, certificationPageSource].join('\n');

assert.match(bottomActionBarSource, /bottom-action-bar--fixed[\s\S]*position:\s*fixed[\s\S]*bottom:\s*0/, 'BottomActionBar must own fixed bottom positioning');
assert.match(bottomActionBarSource, /env\(safe-area-inset-bottom\)/, 'BottomActionBar must include safe-area bottom padding');
assert.match(bottomActionBarSource, /bottom-action-bar--layout-stacked[\s\S]*flex-direction:\s*column/, 'BottomActionBar must support stacked primary and secondary actions');
assert.match(bottomActionBarSource, /bottom-action-bar__button[\s\S]*min-height:\s*88rpx[\s\S]*line-height:\s*88rpx/, 'BottomActionBar buttons must keep stable miniapp touch height');
assert.match(bottomActionBarSource, /:global\(\.ny-large-text\)[\s\S]*min-height:\s*96rpx[\s\S]*line-height:\s*96rpx/, 'BottomActionBar must keep a large-text button height');

assert.match(resumeEditSource, /import BottomActionBar from ['"]@\/components\/BottomActionBar\.vue['"]/, 'resume edit page must import shared BottomActionBar');
assert.match(resumeEditSource, /<BottomActionBar[\s\S]*aria-label="简历编辑操作"[\s\S]*primary-text="保存"/, 'resume edit page must render shared save action bar');
assert.match(resumeEditSource, /padding:[^;]*calc\(144rpx \+ env\(safe-area-inset-bottom\)\)/, 'resume edit page must reserve bottom padding for shared action bar');

assert.match(jobDetailSource, /import BottomActionBar from ['"]@\/components\/BottomActionBar\.vue['"]/, 'job detail page must import shared BottomActionBar');
assert.match(jobDetailSource, /<BottomActionBar[\s\S]*aria-label="职位详情操作"[\s\S]*:primary-disabled="openingCheck"[\s\S]*:primary-text="primaryActionText"[\s\S]*secondary-text="返回职位首页"/, 'job detail page must render shared precheck action bar without claiming local application success');
assert.match(jobDetailSource, /padding:\s*20rpx var\(--ny-page-padding-x\) 220rpx/, 'job detail page must keep enough bottom padding for shared action bar');

assert.match(applicationCheckSource, /import BottomActionBar from ['"]@\/components\/BottomActionBar\.vue['"]/, 'application check page must import shared BottomActionBar');
assert.match(applicationCheckSource, /<BottomActionBar[\s\S]*aria-label="投递确认操作"[\s\S]*layout="stacked"[\s\S]*secondary-text="查看投递记录"/, 'application check page must render stacked shared action bar');
assert.match(applicationCheckSource, /primaryActionDisabled/, 'application check page must keep disabled state derived outside the template');
assert.match(applicationCheckSource, /calc\(252rpx \+ env\(safe-area-inset-bottom\)\)/, 'application check page must reserve bottom padding for stacked actions');
assert.match(applicationCheckSource, /calc\(280rpx \+ env\(safe-area-inset-bottom\)\)/, 'application check large-text mode must reserve bottom padding for stacked actions');

assert.match(certificationPageSource, /import BottomActionBar from ['"]@\/components\/BottomActionBar\.vue['"]/, 'certification page must import shared BottomActionBar');
assert.match(certificationPageSource, /<BottomActionBar[\s\S]*aria-label="残疾人认证操作"[\s\S]*:primary-disabled="view\.actionDisabled"/, 'certification page must render shared fixed action bar');
assert.match(certificationPageSource, /calc\(160rpx \+ env\(safe-area-inset-bottom\)\)/, 'certification page must reserve enough bottom padding for shared action bar');
assert.match(certificationPageSource, /calc\(176rpx \+ env\(safe-area-inset-bottom\)\)/, 'certification large-text mode must reserve bottom padding for shared action bar');
assert.match(certificationPageSource, /ny-large-text[\s\S]*calc\(176rpx \+ env\(safe-area-inset-bottom\)\)/, 'certification large-text mode must reserve bottom safe space for fixed actions');
assert.match(certificationMaterialStatePanelSource, /overflow-wrap:\s*anywhere[\s\S]*word-break:\s*break-word/, 'certification material state long text must wrap instead of squeezing in large text mode');
assert.match(certificationMaterialStatePanelSource, /:global\(\.ny-large-text\.disability-cert-page\) \.certification-material-state__action[\s\S]*min-height:\s*80rpx/, 'certification material action must keep large-text touch height');
assert.match(certificationProgressPanelSource, /white-space:\s*normal[\s\S]*:global\(\.ny-large-text\.disability-cert-page\) \.certification-progress-panel__state-action[\s\S]*min-height:\s*80rpx/, 'certification progress actions must wrap and keep large-text touch height');
assert.match(certificationStatusHeroSource, /certification-status-hero__head[\s\S]*flex-wrap:\s*wrap/, 'certification status hero must allow badge row wrapping');
assert.match(statusBadgeSource, /max-width:\s*100%[\s\S]*white-space:\s*normal[\s\S]*word-break:\s*break-word/, 'status badge must wrap long labels in large text mode');

assert.doesNotMatch(migratedPageSource, /resume-edit-page__actions|resume-edit-page__save|job-detail__footer|application-check__actions/, 'migrated pages must not keep page-local fixed bottom action classes');
assert.doesNotMatch(migratedPageSource, /position:\s*fixed[\s\S]*bottom:\s*0/, 'migrated pages must not own fixed bottom action positioning after BottomActionBar adoption');
assert.doesNotMatch(migratedPageSource, /uni\.request|\/api\/v1/, 'BottomActionBar migration must not introduce direct API calls in pages');
assert.doesNotMatch(migratedPageSource, /pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单|no_show|爽约|已爽约/, 'BottomActionBar migration must not expose platform or no-show states');

assert.doesNotMatch(certificationPageSource, /disability-cert-page__action/, 'certification page must not keep page-local inline bottom action after BottomActionBar adoption');

console.info('miniapp bottom action bar source verification passed');
