import assert from 'node:assert/strict';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';

function runMaterialUploadFoundationContract() {
  const service = new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider());
  const prepared = service.createDevUploadPreparation({
    userId: 'user-foundation-1',
    fileName: 'resume.pdf',
    mimeType: 'application/pdf',
    fileSize: 1024,
  });

  assert.equal(prepared.mode, 'dev');
  assert.equal(prepared.fileId.startsWith('file-user-foundation-1-'), true);
  assert.equal(prepared.fileName, 'resume.pdf');
  assert.equal(prepared.fileUrl, '/materials/dev/user-foundation-1/resume.pdf');
  assert.match(prepared.uploadToken, /^[0-9a-f-]{36}$/i);
  assert.equal(prepared.uploadToken.includes('user-foundation-1'), false);
  assert.equal(prepared.uploadMethod, 'POST');
  assert.equal(prepared.uploadUrl.includes('/api/v1/materials/uploads/dev/user-foundation-1/resume.pdf'), true);
  assert.equal(typeof prepared.expiresAt, 'string');
  assert.equal(prepared.headers['x-upload-mode'], 'dev');
  assert.equal(prepared.headers['x-upload-token'], prepared.uploadToken);
  assert.throws(() => service.createDevUploadResult({ userId: '..', fileName: 'resume.pdf' }));
  assert.throws(() => service.createDevUploadResult({ userId: 'user-foundation-1', fileName: '..' }));
}

runMaterialUploadFoundationContract();
console.log('material upload foundation contract passed');
