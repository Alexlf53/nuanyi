import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const pageSource = readSource('src/pages/applications/check.vue');
const composableSource = readSource('src/composables/useApplicationCheck.ts');

assert.match(pageSource, /useApplicationCheck\(\)/, 'application check page must consume the dedicated state boundary');
assert.doesNotMatch(pageSource, /from ['"]@\/adapters\/application-adapter['"]/, 'application check page must not call the application adapter directly');
assert.match(composableSource, /loadApplicationCheckData[\s\S]*precheckApplication[\s\S]*createApplication/, 'application check composable must own the existing adapter workflow');
assert.match(composableSource, /const missingItems = computed[\s\S]*const primaryActionDisabled = computed/, 'application check composable must own derived check state');
assert.match(pageSource, /function handleCheckItemAction[\s\S]*runMockNavigation\(item\.mockAction\)/, 'application check page must retain its existing navigation boundary');
assert.doesNotMatch(composableSource, /uni\.navigateTo|uni\.switchTab|runMockNavigation/, 'application check composable must not own page navigation');

console.info('miniapp application check page boundary verification passed');
