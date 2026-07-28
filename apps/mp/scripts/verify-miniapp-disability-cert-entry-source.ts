import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const page = read('src/subpackages/certification/disability.vue');
const adapter = read('src/adapters/disability-certification-adapter.ts');
const api = read('src/adapters/miniapp-disability-certification-api.ts');
const mapper = read('src/adapters/miniapp-disability-certification-mapper.ts');
const upload = read('src/adapters/disability-certification-upload-adapter.ts');
const materialView = read('src/adapters/disability-certification-material-view.ts');
const schema = read('src/adapters/disability-certification-material-schema.ts');

assert.match(page, /loadDisabilityCertificationView[\s\S]*getDisabilityCertificationReadFailureView/, 'certification page must use the adapter read seam and formal retry state');
assert.doesNotMatch(page, /uni\.request|mpRequest|\/api\/v1/, 'certification page must not own API request transport');
assert.match(adapter, /fetchMiniappDisabilityCertification[\s\S]*prepareMiniappDisabilityCertificationMaterialUpload[\s\S]*submitMiniappDisabilityCertification/, 'certification adapter must expose read, upload, delete, and submit seams');
assert.match(api, /upload-preparations[\s\S]*materials[\s\S]*submissions/, 'certification API must expose the formal upload, material, and submission routes');
assert.match(api, /materials\/\$\{encodeURIComponent[\s\S]*method: 'DELETE'/, 'certification API must expose material deletion');
assert.match(mapper, /createSafeDisabilityCertificationMaterialViews[\s\S]*createDisabilityCertificationReadFailureView/, 'mapper must preserve material slot mapping and explicit read failure state');
assert.match(schema, /materialType[\s\S]*maxCount[\s\S]*certificate_front[\s\S]*certificate_back[\s\S]*supplementary/, 'material schema must use formal slot metadata and limits');
assert.doesNotMatch(upload, /mp-fixture|hasSubmittableDisabilityCertificationMaterials/, 'material adapter must not derive a mock submit state');
assert.match(materialView, /filter\(\(material\) => material\.materialType === item\.materialType/, 'synced certification materials must be grouped by materialType, never array order');

console.info('miniapp disability certification entry source verification passed');
