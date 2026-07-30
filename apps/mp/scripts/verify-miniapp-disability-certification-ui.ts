import assert from 'node:assert/strict';
import { mapMiniappDisabilityCertificationResponse } from '../src/adapters/miniapp-disability-certification-mapper.ts';

const view = mapMiniappDisabilityCertificationResponse({
  status: 'rejected',
  statusMeta: { value: 'rejected', label: '认证未通过', tone: 'danger', isTerminal: true, description: '请修改后重新提交。' },
  canResubmit: true,
  disabilityType: '肢体残疾',
  disabilityLevel: '二级',
  materials: [{
    fileId: 'certification-file-1',
    materialType: 'certificate_front',
    fileName: 'certificate-front.png',
    mimeType: 'image/png',
    fileSize: 1024,
    uploadedAt: '2026-07-30T00:00:00.000Z',
  }],
  rejectReason: '证件照片不清晰',
  statusHistory: [],
});

assert.equal(view.disabilityType, '肢体残疾', 'current certification response must restore the disability type');
assert.equal(view.disabilityLevel, '二级', 'current certification response must restore the disability level');
assert.equal(view.status.rejectReason, '证件照片不清晰', 'reject reason must stay separate from the progress title');
assert.equal(view.requiredMaterials[0]?.fileId, 'certification-file-1', 'current certification materials must retain the API file id');
assert.equal(view.requiredMaterials[0]?.actionKind, 'view_material', 'persisted materials must be readable through the controlled file route');

console.info('miniapp disability certification UI verification passed');
