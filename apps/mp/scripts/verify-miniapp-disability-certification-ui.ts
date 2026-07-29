import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mapMiniappDisabilityCertificationResponse } from '../src/adapters/miniapp-disability-certification-mapper.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const page = readSource('src/pages/certification/disability.vue');
const progressPanel = readSource('src/components/certification/CertificationProgressPanel.vue');
const materialPreview = readSource('src/components/certification/SafeMaterialPreview.vue');

const view = mapMiniappDisabilityCertificationResponse({
  status: 'rejected',
  statusMeta: { value: 'rejected', label: '认证未通过', tone: 'danger', isTerminal: true, description: '请修改后重新提交。' },
  canResubmit: true,
  disabilityType: '肢体残疾',
  disabilityLevel: '二级',
  materials: [],
  rejectReason: '证件照片不清晰',
  statusHistory: [],
});

assert.equal(view.disabilityType, '肢体残疾', 'current certification response must restore the disability type');
assert.equal(view.disabilityLevel, '二级', 'current certification response must restore the disability level');
assert.match(page, /fetchMiniappCurrentResume\(\)[\s\S]*resume\.disabilityInfo\.disabilityType/, 'certification form must restore registered disability data from the current resume when the certification draft has no value');
assert.equal(view.status.rejectReason, '证件照片不清晰', 'reject reason must stay separate from the progress title');
assert.match(progressPanel, /认证进度[\s\S]*status\.rejectReason[\s\S]*驳回原因/, 'progress panel must display a rejection reason below its title');
assert.match(page, /commitMiniappDisabilityCertificationMaterialUpload\([\s\S]*replaceMaterialId/, 'replacement must forward the persisted material id to the API');
assert.match(page, /deleteMiniappDisabilityCertificationMaterial\(materialId\)/, 'delete must call the persisted material API');
assert.match(page, /catch \(submitError\) \{[\s\S]*uni\.showToast/, 'submission failures must be surfaced as a Toast');
assert.doesNotMatch(page, /error\.value|:error="error"/, 'certification page must not render operation errors under supplementary materials');
assert.doesNotMatch(materialPreview, /safe-material-preview__error|error\?: string/, 'material preview must not own an inline error area');

console.info('miniapp disability certification UI verification passed');
