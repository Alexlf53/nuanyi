import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const page = read('src/pages/certification/disability.vue');
const adapter = read('src/adapters/disability-certification-adapter.ts');
const mapper = read('src/adapters/miniapp-disability-certification-mapper.ts');
const uploadAdapter = read('src/adapters/disability-certification-upload-adapter.ts');
const materialView = read('src/adapters/disability-certification-material-view.ts');

for (const component of ['CertificationStatusHero', 'CertificationProgressPanel', 'SafeMaterialPreview', 'RuntimeState']) {
  if (!page.includes(component)) throw new Error(`certification readback page must render ${component}`);
}

for (const field of ['view.status', 'view.resubmit', 'view.requiredMaterials', 'view.pendingNotice']) {
  if (!page.includes(field)) throw new Error(`certification readback page must render ${field}`);
}

if (!/await submitDisabilityCertification[\s\S]*await refreshCertificationView/.test(page)) {
  throw new Error('certification submission must refresh the server readback');
}

if (!/view\.pendingNotice\.state !== ['"]error['"][\s\S]*BottomActionBar/.test(page)) {
  throw new Error('certification write actions must be unavailable while readback is in an error state');
}

if (!/!view\.actionDisabled[\s\S]*BottomActionBar/.test(page)) {
  throw new Error('certification write actions must respect the server readback permission');
}

if (!/catch[\s\S]*getDisabilityCertificationSubmissionFailureView/.test(page)) {
  throw new Error('certification submission failure must render a retryable error state');
}

if (!/export function getDisabilityCertificationSubmissionFailureView/.test(adapter)) {
  throw new Error('certification adapter must own submission failure copy');
}

if (!/rejectReason[\s\S]*resubmitMessage[\s\S]*materials/.test(mapper)) {
  throw new Error('certification mapper must preserve rejection, resubmission, and material readback');
}

if (/materials\?\.\[0\]/.test(uploadAdapter) || !/additionalMaterials\.map/.test(materialView)) {
  throw new Error('certification material summaries must consume every server material');
}

if (/mock.*success|模拟成功|本地成功数据/i.test(page)) {
  throw new Error('certification page must not create local success data');
}

console.info('miniapp disability certification readback source verification passed');
