import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const page = read('src/subpackages/certification/disability.vue');
const adapter = read('src/adapters/disability-certification-adapter.ts');
const api = read('src/adapters/miniapp-disability-certification-api.ts');
const upload = read('src/adapters/disability-certification-upload-adapter.ts');

assert.match(api, /MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH[\s\S]*fetchMiniappDisabilityCertification/, 'certification read must consume the formal current API');
assert.match(api, /upload-preparations[\s\S]*materials[\s\S]*submissions/, 'certification API client must expose formal upload, commit, and submission paths');
assert.match(api, /materials\/\$\{encodeURIComponent[\s\S]*method: 'DELETE'/, 'certification API client must expose formal material deletion');
assert.match(adapter, /fetchMiniappDisabilityCertification[\s\S]*getDisabilityCertificationReadFailureView/, 'certification adapter must expose API read and explicit error view seams');
assert.match(adapter, /loadDisabilityCertificationView[\s\S]*prepareMiniappDisabilityCertificationMaterialUpload[\s\S]*submitMiniappDisabilityCertification/, 'certification adapter must own read, upload, and submit seams');
assert.match(page, /try \{[\s\S]*await loadDisabilityCertificationView\(\)[\s\S]*catch \{[\s\S]*getDisabilityCertificationReadFailureView/, 'certification page must expose a retryable read error state');
assert.match(page, /materialType[\s\S]*uploadMiniappPreparedFile[\s\S]*replaceMaterialId/, 'certification page must upload and replace materials through the adapter seam');
assert.match(page, /deleteMiniappDisabilityCertificationMaterial[\s\S]*handleRemove/, 'certification page must expose material deletion');
assert.match(page, /submitMiniappDisabilityCertification\(\{[\s\S]*certificateNumber/, 'certification page must submit certification metadata without a materials payload');
assert.doesNotMatch(page, /materials:\s*\[/, 'certification submission must use persisted material drafts as the API source of truth');
assert.doesNotMatch(upload, /mp-fixture|hasSubmittableDisabilityCertificationMaterials/, 'material adapter must not derive a local submit state');

console.info('miniapp disability submit truth verification passed');
