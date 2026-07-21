import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pageSource = readFileSync(join(root, 'src/pages/profile/address.vue'), 'utf8');

assert.match(pageSource, /role="form" aria-label="住址管理表单，依次填写省、市、区县和详细地址"/, 'form label must describe the structured input order');
assert.match(pageSource, /省、市、区县和详细地址共同组成汇总地址/, 'group description must explain address composition');
assert.match(pageSource, /aria-label="省，结构化住址第1项，必填，最多32个字"[\s\S]*aria-label="市，结构化住址第2项，必填，最多32个字"[\s\S]*aria-label="区县，结构化住址第3项，必填，最多32个字"[\s\S]*aria-label="详细地址，结构化住址第4项，必填，最多200个字"/, 'all structured inputs must have aligned screen-reader labels');
assert.match(pageSource, /aria-label="保存结构化住址并重新读取最新地址"/, 'save action must describe API reread semantics');
assert.match(pageSource, /\.ny-large-text\.address-page \.address-page__input,[\s\S]*font-size:\s*34rpx[\s\S]*line-height:\s*48rpx/, 'large text inputs must keep readable dimensions');
assert.doesNotMatch(pageSource, /addressText|mock success|fake success|演示成功/, 'accessibility page must not retain legacy or fake-success copy');

console.info('miniapp address accessibility large-text verification passed');
