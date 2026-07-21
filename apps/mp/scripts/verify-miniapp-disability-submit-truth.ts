import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const page = read('src/pages/certification/disability.vue');
const adapter = read('src/adapters/disability-certification-adapter.ts');
const api = read('src/adapters/miniapp-disability-certification-api.ts');
const upload = read('src/adapters/disability-certification-upload-adapter.ts');

assert.match(api, /MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH[\s\S]*fetchMiniappDisabilityCertification/, 'certification read must consume the formal current API');
assert.doesNotMatch(api, /SUBMISSIONS_PATH|submitMiniappDisabilityCertification|createDisabilityCertificationSubmitUnavailableResult|catch \{/, 'certification API client must not expose an unverified submit path or swallow read failures');
assert.match(adapter, /fetchMiniappDisabilityCertification[\s\S]*getDisabilityCertificationReadFailureView/, 'certification adapter must expose API read and explicit error view seams');
assert.doesNotMatch(adapter, /mp-fixture|submitDisabilityCertification|prepareDisabilityCertificationMaterialUpload/, 'certification adapter must not depend on fixture or unsupported submit/upload flows');
assert.match(page, /try \{[\s\S]*await loadDisabilityCertificationView\(\)[\s\S]*catch \{[\s\S]*getDisabilityCertificationReadFailureView/, 'certification page must expose a retryable read error state');
assert.doesNotMatch(page, /submitDisabilityCertification|uni\.chooseImage|holderName/, 'certification page must not fabricate material selection or submission');
assert.doesNotMatch(upload, /mp-fixture|hasSubmittableDisabilityCertificationMaterials/, 'material stop line must not derive a local submittable state');
assert.match(upload, /actionDisabled: true[\s\S]*actionKind: 'unavailable'/, 'material stop line must remain visibly disabled without a commit contract');

console.info('miniapp disability submit truth verification passed');
