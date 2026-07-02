import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const resumePageSource = readSource('src/pages/resume/index.vue');

assert.match(resumePageSource, /resume-page__action-bar[\s\S]*position:\s*fixed[\s\S]*env\(safe-area-inset-bottom\)/, 'resume edit page must keep a fixed safe-area action bar');
assert.match(resumePageSource, /resume-page__action-bar[\s\S]*z-index:\s*40[\s\S]*background:\s*#ffffff/i, 'resume edit action bar must use an opaque layer above scrolled content');
assert.match(resumePageSource, /resume-page__action-bar[\s\S]*flex-direction:\s*row[\s\S]*align-items:\s*center/, 'resume edit action bar must keep buttons in one row');
assert.match(resumePageSource, /--resume-action-bar-space[\s\S]*padding:[^;]*var\(--resume-action-bar-space\)[^;]*env\(safe-area-inset-bottom\)/, 'resume edit content must reserve bottom space for the action bar');
assert.match(resumePageSource, /resume-page__secondary-action[\s\S]*resume-page__primary-action/, 'resume edit action bar must keep secondary and primary action hierarchy');
assert.match(resumePageSource, /resume-page__secondary-action,\s*\n\.resume-page__primary-action[\s\S]*min-height:\s*88rpx[\s\S]*font-size:\s*var\(--ny-font-secondary-size\)[\s\S]*line-height:\s*88rpx/, 'resume edit action buttons must keep consistent size and font in normal mode');
assert.match(resumePageSource, /ny-large-text\.resume-page \.resume-page__action-bar[\s\S]*flex-direction:\s*row/, 'resume edit action bar must stay one row in large text mode');
assert.match(resumePageSource, /ny-large-text\.resume-page \.resume-page__secondary-action,\s*\n\.ny-large-text\.resume-page \.resume-page__primary-action[\s\S]*min-height:\s*96rpx[\s\S]*font-size:\s*var\(--ny-font-body-size\)[\s\S]*line-height:\s*96rpx/, 'resume edit action buttons must keep consistent size and font in large text mode');
assert.match(resumePageSource, /姓名和手机号为投递前置必填项/, 'resume edit page must explain required basic fields');
assert.match(resumePageSource, /请填写与实名认证一致的姓名[\s\S]*联系信息由平台规则保护/, 'resume edit fields must keep readable helper copy');
assert.match(resumePageSource, /resume-page__fact-label[\s\S]*resume-page__fact-value/, 'resume edit facts must use stable label-value rows');
assert.match(resumePageSource, /ny-large-text\.resume-page[\s\S]*--resume-action-bar-space/, 'resume edit page must reserve larger bottom space in large text mode');
assert.doesNotMatch(resumePageSource, /resume-page__actions[\s\S]*flex-direction:\s*column/, 'resume edit action buttons must not stack into two rows');
assert.doesNotMatch(resumePageSource, /uni\.request|\/api\/v1/, 'resume edit page must not call or compose API paths directly');
assert.doesNotMatch(resumePageSource, /pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单/, 'resume edit page must not expose platform lead pool states');
assert.doesNotMatch(resumePageSource, /no_show|爽约|已爽约/, 'resume edit page must not expose no-show wording');

console.info('miniapp resume edit ux source verification passed');
