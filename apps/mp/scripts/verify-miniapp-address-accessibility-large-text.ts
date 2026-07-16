import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const pageSource = readSource('src/pages/profile/address.vue');

assert.match(pageSource, /:class=\"\{ 'ny-large-text': largeTextEnabled \}\"/, 'address page must keep the large-text root class hook');
assert.match(pageSource, /role=\"form\" aria-label=\"住址管理表单\"/, 'address page form container must expose a readable form label');
assert.match(pageSource, /aria-label=\"省市区和详细地址，最多200个字\"/, 'address page must expose a readable aria label for the address textarea');
assert.match(pageSource, /aria-label=\"经度，可选，如120\.1551\"/, 'address page must expose a readable aria label for longitude input');
assert.match(pageSource, /aria-label=\"纬度，可选，如30\.2741\"/, 'address page must expose a readable aria label for latitude input');
assert.match(pageSource, /aria-label=\"保存住址并重新读取最新地址\"/, 'address page save action must expose readable feedback semantics');
assert.match(pageSource, /\.address-page__title[\s\S]*overflow-wrap:\s*anywhere[\s\S]*word-break:\s*break-word/, 'address title must wrap instead of overflowing in large-text mode');
assert.match(pageSource, /\.address-page__desc,[\s\S]*\.address-page__label[\s\S]*overflow-wrap:\s*anywhere[\s\S]*word-break:\s*break-word/, 'address descriptions and labels must wrap in large-text mode');
assert.match(pageSource, /\.address-page__input,[\s\S]*\.address-page__textarea[\s\S]*width:\s*100%[\s\S]*box-sizing:\s*border-box/, 'address inputs must stay within the card width');
assert.match(pageSource, /\.ny-large-text\.address-page \.address-page__input,[\s\S]*\.ny-large-text\.address-page \.address-page__textarea[\s\S]*font-size:\s*34rpx[\s\S]*line-height:\s*48rpx/, 'address inputs must scale in large-text mode without clipping');
assert.match(pageSource, /\.ny-large-text\.address-page \.address-page__submit[\s\S]*min-height:\s*96rpx/, 'address save button must keep a large-text touch target');
assert.doesNotMatch(pageSource, /mock success|fake success|演示成功|已按附近排序|真实 API 已接入完成/, 'address page accessibility work must not introduce misleading success or engineering copy');

console.info('miniapp address accessibility large-text verification passed');
