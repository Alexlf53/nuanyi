import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const pageSource = readSource('src/subpackages/certification/disability.vue');
const preflightSource = readSource('src/pages/certification/useDisabilityCertificationPreflight.ts');

assert.match(pageSource, /<CertificationProgressPanel[\s\S]*:status="view\.status"/, 'disability certification page must render progress and current status from the API view');
assert.match(pageSource, /<SafeMaterialPreview[\s\S]*:materials="view\.requiredMaterials"/, 'disability certification page must render the three material display cards from API materials');
assert.doesNotMatch(pageSource, /uni\.chooseImage|uni\.chooseMedia|uni\.uploadFile|uploadToken|signedUrl|objectKey|bucket|internalPath|storageRef/, 'disability certification page must not hold upload protocol or storage details');

assert.doesNotMatch(pageSource, /useDisabilityCertificationPreflight|materialPreview|unavailableNotice|resubmitNotice/, 'display-only certification page must not keep removed duplicate cards');
assert.match(preflightSource, /const unavailableNotice = computed\(\(\) => \(\{[\s\S]*当前认证资料暂不可提交[\s\S]*请稍后再试/, 'disability certification preflight composable must own the unavailable submit notice');
assert.match(preflightSource, /const resubmitNotice = computed\(\(\) => view\.value\.resubmit\?\.available/, 'disability certification preflight composable must own resubmit preview readiness');
assert.doesNotMatch(preflightSource, /mock success|fake success|演示成功/, 'disability certification preflight split must not introduce mock success paths');

console.info('miniapp disability page preflight split verification passed');
