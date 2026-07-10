import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const pageSource = readSource('src/pages/certification/disability.vue');
const adapterSource = readSource('src/adapters/disability-certification-adapter.ts');
const mapperSource = readSource('src/adapters/miniapp-disability-certification-mapper.ts');
const apiSource = readSource('src/adapters/miniapp-disability-certification-api.ts');
const uploadAdapterSource = readSource('src/adapters/disability-certification-upload-adapter.ts');
const materialViewSource = readSource('src/adapters/disability-certification-material-view.ts');

for (const component of ['CertificationStatusHero', 'CertificationProgressPanel', 'SafeMaterialPreview', 'RuntimeState']) {
  assert.match(pageSource, new RegExp(component), `certification page must render ${component} for readback runtime states`);
}

for (const field of ['view.status', 'view.pendingNotice', 'view.requiredMaterials', 'view.resubmit']) {
  assert.match(pageSource, new RegExp(field.replace('.', '\\.')), `certification page must consume ${field} from adapter readback`);
}

assert.match(
  pageSource,
  /await submitDisabilityCertification[\s\S]*await refreshCertificationView/,
  'certification submit must immediately refresh server readback after the POST result',
);
assert.match(
  pageSource,
  /view\.pendingNotice\.state !== ['"]error['"][\s\S]*BottomActionBar/,
  'certification write controls must stay hidden when current readback failed',
);
assert.match(
  pageSource,
  /!view\.actionDisabled[\s\S]*BottomActionBar/,
  'certification write controls must respect server-derived write availability',
);
assert.match(
  pageSource,
  /catch[\s\S]*getDisabilityCertificationSubmissionFailureView/,
  'certification submit failure must render an adapter-owned retryable error state',
);
assert.doesNotMatch(
  pageSource,
  /miniapp-disability-certification-api|fetchMiniappDisabilityCertification|submitMiniappDisabilityCertification|\/api\/v1|uni\.request|uni\.uploadFile|OSS|objectKey|bucket|signedUrl|storageRef/i,
  'certification page must not own API paths, request calls, real upload, OSS, or storage internals',
);
assert.doesNotMatch(
  pageSource,
  /模拟成功|本地成功数据|上传成功|材料上传成功|提交成功|认证成功|已重新提交|重提成功/,
  'certification page must not create local success, upload, certification, or resubmit success copy',
);

assert.match(
  adapterSource,
  /export function getDisabilityCertificationSubmissionFailureView/,
  'certification adapter must own submission failure copy',
);
assert.match(
  mapperSource,
  /rejectReason[\s\S]*resubmitMessage[\s\S]*createSafeDisabilityCertificationMaterialViews/,
  'certification mapper must preserve rejection, resubmission, and material readback fields',
);
assert.match(
  apiSource,
  /fetchMiniappDisabilityCertification[\s\S]*submitMiniappDisabilityCertification[\s\S]*createMiniappSessionHeader/,
  'certification API adapter must keep current and submit calls behind the session-aware API seam',
);
assert.doesNotMatch(
  uploadAdapterSource,
  /materials\?\.\[0\]/,
  'safe material summary mapper must not collapse server materials to the first material only',
);
assert.match(
  materialViewSource,
  /additionalMaterials\.map/,
  'safe material summary mapper must consume every server-returned material summary',
);

console.info('miniapp disability certification auth readback runtime verification passed');
