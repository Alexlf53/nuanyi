import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const page = read('src/subpackages/certification/disability.vue');
const adapter = read('src/adapters/disability-certification-adapter.ts');
const api = read('src/adapters/miniapp-disability-certification-api.ts');
const upload = read('src/adapters/disability-certification-upload-adapter.ts');
const materialPreview = read('src/components/certification/SafeMaterialPreview.vue');

assert.match(api, /MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH[\s\S]*fetchMiniappDisabilityCertification/, 'certification read must consume the formal current API');
assert.match(api, /upload-preparations[\s\S]*materials[\s\S]*submissions/, 'certification API client must expose formal upload, commit, and submission paths');
assert.match(api, /materials\/\$\{encodeURIComponent[\s\S]*method: 'DELETE'/, 'certification API client must expose formal material deletion');
assert.match(adapter, /fetchMiniappDisabilityCertification[\s\S]*getDisabilityCertificationReadFailureView/, 'certification adapter must expose API read and explicit error view seams');
assert.match(adapter, /loadDisabilityCertificationView[\s\S]*prepareMiniappDisabilityCertificationMaterialUpload[\s\S]*submitMiniappDisabilityCertification/, 'certification adapter must own read, upload, and submit seams');
assert.match(page, /try \{[\s\S]*await loadDisabilityCertificationView\(\)[\s\S]*catch \{[\s\S]*getDisabilityCertificationReadFailureView/, 'certification page must expose a retryable read error state');
assert.match(page, /materialType[\s\S]*uploadMiniappPreparedFile[\s\S]*replaceMaterialId/, 'certification page must upload and replace materials through the adapter seam');
assert.match(page, /deleteMiniappDisabilityCertificationMaterial[\s\S]*handleRemove/, 'certification page must expose material deletion');
assert.doesNotMatch(page, /certificateNumber/, 'certificate number must not be rendered or managed by the miniapp certification page');
assert.match(page, /publicJobDisabilityTypeOptions[\s\S]*disabilityCertificationLevelOptions/, 'certification page must consume the shared disability dictionaries');
assert.match(page, /<picker[^>]*:range="publicJobDisabilityTypeOptions"[\s\S]*<picker[^>]*:range="disabilityCertificationLevelOptions"/, 'certification type and level must be selected from native pickers');
assert.doesNotMatch(page, /placeholder="请输入残障类别"|placeholder="请输入残障等级"/, 'certification type and level must not be free-text inputs');
assert.doesNotMatch(page, /materials:\s*\[/, 'certification submission must use persisted material drafts as the API source of truth');
assert.doesNotMatch(upload, /mp-fixture|hasSubmittableDisabilityCertificationMaterials/, 'material adapter must not derive a local submit state');
assert.doesNotMatch(materialPreview, /safe-material-preview__placeholder/, 'empty material cards must use the single header upload action instead of a placeholder tag');
assert.match(materialPreview, /uploadedItems\(card\)/, 'material actions must only render for uploaded files');

console.info('miniapp disability submit truth verification passed');
