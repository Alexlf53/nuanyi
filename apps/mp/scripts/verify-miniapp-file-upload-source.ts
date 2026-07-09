import { readFileSync } from 'node:fs';

const resumeApiSource = readFileSync(new URL('../src/adapters/miniapp-resume-api.ts', import.meta.url), 'utf8');
const disabilityApiSource = readFileSync(new URL('../src/adapters/miniapp-disability-certification-api.ts', import.meta.url), 'utf8');

if (!resumeApiSource.includes('mapMiniappFileUploadResult')) {
  throw new Error('resume attachment upload should reuse miniapp file upload mapper');
}

if (!resumeApiSource.includes('fileId: response.attachmentId')) {
  throw new Error('resume attachment upload should keep attachmentId as fileId');
}

if (!disabilityApiSource.includes('mapMiniappFileUploadPreparation') || !disabilityApiSource.includes('mapMiniappFileUploadResult')) {
  throw new Error('disability upload should reuse miniapp file upload mapper');
}

if (!disabilityApiSource.includes('fileId: material.materialId ??')) {
  throw new Error('disability upload should keep materialId as fileId when upload result is available');
}

console.log('Miniapp file upload source seam verified.');
