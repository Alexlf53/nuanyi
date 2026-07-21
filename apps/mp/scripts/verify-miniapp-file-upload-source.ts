import { readFileSync } from 'node:fs';

const resumeUploadApiSource = readFileSync(new URL('../src/adapters/miniapp-resume-attachment-upload-api.ts', import.meta.url), 'utf8');

if (!resumeUploadApiSource.includes('uploadMiniappPreparedFile')) {
  throw new Error('resume attachment upload should reuse miniapp file upload mapper');
}

if (!resumeUploadApiSource.includes('FileUploadPreparationDto')) {
  throw new Error('resume attachment upload should consume the formal prepared upload contract');
}

console.log('Miniapp resume file upload source seam verified.');
