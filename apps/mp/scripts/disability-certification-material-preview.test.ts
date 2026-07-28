import assert from 'node:assert/strict';
import {
  getDisabilityCertificationMaterialPreviewMode,
  previewDisabilityCertificationMaterial,
} from '../src/adapters/disability-certification-material-preview';

async function run() {
  assert.equal(getDisabilityCertificationMaterialPreviewMode('certificate-front.jpg', 'image/jpeg'), 'image');
  assert.equal(getDisabilityCertificationMaterialPreviewMode('supporting-document.pdf', 'application/pdf'), 'document');

  const imageCalls: Array<{ current: string; urls: string[] }> = [];
  await previewDisabilityCertificationMaterial({
    fileName: 'certificate-front.jpg',
    mimeType: 'image/jpeg',
    filePath: '/tmp/certificate-front.jpg',
    previewImage: (options) => {
      imageCalls.push({ current: options.current, urls: options.urls });
      options.success?.({});
    },
    openDocument: () => {
      throw new Error('图片不应调用文档查看器');
    },
  });
  assert.deepEqual(imageCalls, [{ current: '/tmp/certificate-front.jpg', urls: ['/tmp/certificate-front.jpg'] }]);

  const documentCalls: Array<{ filePath: string; showMenu: boolean }> = [];
  await previewDisabilityCertificationMaterial({
    fileName: 'supporting-document.pdf',
    mimeType: 'application/pdf',
    filePath: '/tmp/supporting-document.pdf',
    previewImage: () => {
      throw new Error('PDF 不应调用图片预览');
    },
    openDocument: (options) => {
      documentCalls.push({ filePath: options.filePath, showMenu: options.showMenu });
      options.success?.({});
    },
  });
  assert.deepEqual(documentCalls, [{ filePath: '/tmp/supporting-document.pdf', showMenu: true }]);
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
