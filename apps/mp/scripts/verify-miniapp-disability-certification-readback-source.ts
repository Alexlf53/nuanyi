import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const page = read('src/subpackages/certification/disability.vue');
const api = read('src/adapters/miniapp-disability-certification-api.ts');
const mapper = read('src/adapters/miniapp-disability-certification-mapper.ts');
const upload = read('src/adapters/disability-certification-upload-adapter.ts');

for (const component of ['CertificationProgressPanel', 'SafeMaterialPreview', 'RuntimeState']) {
  assert.ok(page.includes(component), `certification readback page must render ${component}`);
}
assert.match(page, /setNavigationBarTitle\(\{ title: ['"]残障认证['"] \}\)/, 'certification page must use the candidate-facing title');
assert.match(page, /:status="view\.status"/, 'progress card must show the current certification status tag');
assert.doesNotMatch(page, /CertificationStatusHero|disability-cert-page__header|disability-cert-page__unavailable/, 'certification page must not render the removed duplicate cards');

assert.match(api, /header: createMiniappSessionHeader\(\)[\s\S]*return mapMiniappDisabilityCertificationResponse/, 'current certification read must use the unified API transport');
assert.doesNotMatch(api, /fallback|catch \{|mp-fixture/, 'API read failure must not return fixture or fallback data');
assert.match(mapper, /createDisabilityCertificationReadFailureView[\s\S]*state: 'error'/, 'mapper must provide a formal read failure view');
assert.match(mapper, /rejectReason[\s\S]*resubmitMessage[\s\S]*materials/, 'mapper must preserve real rejection, resubmission, and material readback');
assert.doesNotMatch(upload, /mp-fixture/, 'material read model must not use fixture requirements');
assert.doesNotMatch(page, /mock.*success|模拟成功|本地成功数据/i, 'certification page must not create local success data');

console.info('miniapp disability certification readback source verification passed');
