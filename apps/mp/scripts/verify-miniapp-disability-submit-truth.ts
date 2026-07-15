import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const page = readSource('src/pages/certification/disability.vue');
const adapter = readSource('src/adapters/disability-certification-adapter.ts');
const uploadFlow = readSource('src/adapters/disability-certification-upload-flow.ts');
const apiClient = readSource('src/adapters/miniapp-disability-certification-api.ts');

assert.doesNotMatch(page, /holderName|disabilityType:\s*holderName|submitDisabilityCertification|handleDisabilityCertificationMaterialAction|uni\.chooseImage/, 'certification page must not submit unsupported holder or material fields');
assert.match(page, /当前认证资料暂不可提交/, 'certification page must show an honest unavailable state');
assert.doesNotMatch(adapter, /submitMiniappDisabilityCertification|prepareDisabilityCertificationMaterialUpload/, 'certification adapter must not invoke unsupported submit or upload flows');
assert.match(adapter, /认证资料暂不可提交，请稍后再试/, 'certification adapter must return a readable unavailable state');
assert.doesNotMatch(uploadFlow, /defaultUploadCandidate|disability-certificate\.png|uploadPreparedDisabilityCertificationMaterial/, 'upload flow must not fabricate a material candidate or upload result');
assert.doesNotMatch(apiClient, /DevDisabilityMaterialUploadResponse|uploadPreparedDisabilityCertificationMaterial|uploadPreparedDisabilityCertificationFile/, 'API client must not expose a fake upload-success path');

console.info('miniapp disability submit truth verification passed');
