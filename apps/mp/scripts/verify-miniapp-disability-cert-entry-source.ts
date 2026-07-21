import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const page = read('src/pages/certification/disability.vue');
const adapter = read('src/adapters/disability-certification-adapter.ts');
const api = read('src/adapters/miniapp-disability-certification-api.ts');
const mapper = read('src/adapters/miniapp-disability-certification-mapper.ts');
const upload = read('src/adapters/disability-certification-upload-adapter.ts');
const materialView = read('src/adapters/disability-certification-material-view.ts');

assert.match(page, /loadDisabilityCertificationView[\s\S]*getDisabilityCertificationReadFailureView/, 'certification page must use the adapter read seam and formal retry state');
assert.doesNotMatch(page, /uni\.request|uni\.chooseImage|submitDisabilityCertification|uploadToken|uploadUrl/, 'certification page must not own request, material upload, or submission transport');
assert.match(adapter, /fetchMiniappDisabilityCertification[\s\S]*getDisabilityCertificationReadFailureView/, 'certification adapter must expose fail-closed read and error seams');
assert.doesNotMatch(adapter, /mp-fixture|submitMiniappDisabilityCertification|prepareDisabilityCertificationMaterialUpload/, 'certification adapter must not retain fixture or fake submit wiring');
assert.match(api, /MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH[\s\S]*createMiniappSessionHeader\(\)/, 'certification API must use the current read endpoint and unified session transport');
assert.doesNotMatch(api, /submissions|upload-preparations|catch\s*\{/, 'without a material commit contract, miniapp API must not expose submit/upload success paths or swallow failures');
assert.match(mapper, /createDisabilityCertificationReadLoadingView[\s\S]*createDisabilityCertificationReadFailureView[\s\S]*mapMiniappDisabilityCertificationResponse/, 'mapper must keep explicit loading, error, and API readback models');
assert.match(upload, /actionDisabled: true[\s\S]*actionKind: 'unavailable'/, 'material preparation must stay disabled until a real commit contract exists');
assert.doesNotMatch(upload, /mp-fixture|hasSubmittableDisabilityCertificationMaterials/, 'material adapter must not derive a local submit success path');
assert.match(materialView, /additionalMaterials\.map/, 'synced certification materials must retain every API material');

console.info('miniapp disability certification entry source verification passed');
