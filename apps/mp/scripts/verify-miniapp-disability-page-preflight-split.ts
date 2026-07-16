import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const pageSource = readSource('src/pages/certification/disability.vue');
const preflightSource = readSource('src/pages/certification/useDisabilityCertificationPreflight.ts');

assert.match(pageSource, /import \{ useDisabilityCertificationPreflight \} from '\.\/useDisabilityCertificationPreflight';/, 'disability certification page must read material preflight state through a page composable');
assert.match(pageSource, /const \{ materialPreview, unavailableNotice, resubmitNotice \} = useDisabilityCertificationPreflight\(view\);/, 'disability certification page must consume material preview and unavailable copy from the preflight composable');
assert.match(pageSource, /<SafeMaterialPreview[\s\S]*:title="materialPreview\.title"[\s\S]*:description="materialPreview\.description"[\s\S]*:hint="materialPreview\.hint"[\s\S]*:materials="materialPreview\.materials"/, 'disability certification page must render material preview through the preflight seam');
assert.doesNotMatch(pageSource, /uni\.chooseImage|uni\.chooseMedia|uni\.uploadFile|uploadToken|signedUrl|objectKey|bucket|internalPath|storageRef/, 'disability certification page must not hold upload protocol or storage details');

assert.match(preflightSource, /const materialPreview = computed\(\(\) => \(\{[\s\S]*view\.value\.materialHint[\s\S]*view\.value\.requiredMaterials/, 'disability certification preflight composable must own material preview preparation from the certification view');
assert.match(preflightSource, /const unavailableNotice = computed\(\(\) => \(\{[\s\S]*当前认证资料暂不可提交[\s\S]*请稍后再试/, 'disability certification preflight composable must own the unavailable submit notice');
assert.match(preflightSource, /const resubmitNotice = computed\(\(\) => view\.value\.resubmit\?\.available/, 'disability certification preflight composable must own resubmit preview readiness');
assert.doesNotMatch(preflightSource, /mock success|fake success|演示成功/, 'disability certification preflight split must not introduce mock success paths');

console.info('miniapp disability page preflight split verification passed');
