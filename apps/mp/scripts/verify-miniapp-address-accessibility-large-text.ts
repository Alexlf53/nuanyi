import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pageSource = readFileSync(join(root, 'src/subpackages/profile/address.vue'), 'utf8');

assert.match(pageSource, /role="form" aria-label="住址管理表单，选择所在地区并填写详细地址"/, 'form label must describe the reduced address form');
assert.match(pageSource, /所在地区[\s\S]*aria-label="选择省、市、区县"[\s\S]*详细地址/, 'address page must expose one region picker and a detail address field');
assert.match(pageSource, /<input v-model="form\.detailAddress" class="address-page__detail-input"/, 'detail address must use the stable native input control');
assert.doesNotMatch(pageSource, /address-page__desc|省、市、区县和详细地址共同组成汇总地址|汇总地址|v-model="form\.(province|city|district|longitude|latitude)"/, 'address page must not render explanatory, summary, or coordinate text inputs');
assert.match(pageSource, /<BottomActionBar v-if="!addressRuntimeCopy" aria-label="住址管理操作" primary-text="保存住址" @primary="submit"/, 'save action must use the shared fixed bottom action bar');
assert.match(pageSource, /\.ny-large-text\.address-page \.address-page__detail-input,[\s\S]*\.address-page__region-picker[\s\S]*font-size:\s*34rpx[\s\S]*line-height:\s*48rpx/, 'large text detail field and region picker must keep readable dimensions');
assert.doesNotMatch(pageSource, /addressText|mock success|fake success|演示成功/, 'accessibility page must not retain legacy or fake-success copy');

console.info('miniapp address accessibility large-text verification passed');
