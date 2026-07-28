import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const overviewApi = readFileSync(new URL('../src/adapters/miniapp-resume-api.ts', import.meta.url), 'utf8');
const attachmentReadApi = readFileSync(new URL('../src/adapters/miniapp-resume-attachment-read-api.ts', import.meta.url), 'utf8');
const attachmentUploadApi = readFileSync(new URL('../src/adapters/miniapp-resume-attachment-upload-api.ts', import.meta.url), 'utf8');
const adapter = readFileSync(new URL('../src/adapters/resume-adapter.ts', import.meta.url), 'utf8');
const editPage = readFileSync(new URL('../src/subpackages/resume/edit.vue', import.meta.url), 'utf8');

assert.match(overviewApi, /fetchMiniappCurrentResume[\s\S]*saveMiniappCurrentResume/, 'resume overview must stay behind its dedicated read/write API');
assert.doesNotMatch(overviewApi, /uploadToken|uploadUrl|attachments\/prepare|downloadMiniappFile/, 'resume overview API must not own attachment upload or read transport');

assert.match(attachmentReadApi, /ResumeAttachmentReadDto[\s\S]*listMiniappResumeAttachments[\s\S]*deleteMiniappResumeAttachment[\s\S]*downloadMiniappResumeAttachment/, 'attachment read API must use the formal read DTO for list, delete, and controlled download');
assert.doesNotMatch(attachmentReadApi, /uploadToken|uploadUrl|\/prepare|uploadMiniappPreparedFile/, 'attachment read API must not expose upload preparation state');

assert.match(attachmentUploadApi, /FileUploadPreparationDto/, 'attachment upload API must use the formal preparation contract');
assert.match(attachmentUploadApi, /PrepareMiniappResumeAttachmentUploadRequestDto/, 'attachment upload API must use the formal prepare request contract');
assert.match(attachmentUploadApi, /CommitMiniappResumeAttachmentUploadRequestDto/, 'attachment upload API must use the formal commit request contract');
assert.match(attachmentUploadApi, /prepareMiniappResumeAttachmentUpload[\s\S]*uploadPreparedMiniappResumeAttachment[\s\S]*commitMiniappResumeAttachmentUpload/, 'attachment upload API must keep prepare, byte upload, and commit explicit');
assert.match(adapter, /prepareMiniappResumeAttachmentUpload[\s\S]*uploadPreparedMiniappResumeAttachment[\s\S]*commitMiniappResumeAttachmentUpload/, 'resume adapter must orchestrate the formal upload sequence');
assert.match(adapter, /uploadToken: prepared\.uploadToken, fileId: prepared\.fileId/, 'resume adapter must commit only the API-prepared token and file id');

assert.doesNotMatch(editPage, /uploadToken|uploadUrl/, 'resume page must not hold upload credentials or transport URLs');
assert.match(editPage, /await uploadResumeAttachment[\s\S]*await loadAttachments\(\)/, 'successful upload must reload the API attachment list');
assert.match(editPage, /catch \(error\)[\s\S]*附件上传失败，请重试/, 'upload failure must remain a visible retryable error');

console.info('miniapp resume file boundary verification passed');
