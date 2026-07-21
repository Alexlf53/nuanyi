import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync(new URL('../src/adapters/miniapp-resume-api.ts', import.meta.url), 'utf8');
const adapter = readFileSync(new URL('../src/adapters/resume-adapter.ts', import.meta.url), 'utf8');
const upload = readFileSync(new URL('../src/adapters/miniapp-file-upload.ts', import.meta.url), 'utf8');

assert.match(api, /uploadToken: string;[\s\S]*fileId: string/, 'submit API request must require uploadToken and fileId');
assert.match(adapter, /uploadToken: prepared\.uploadToken, fileId: prepared\.fileId/, 'adapter must submit the prepared token and file id');
assert.match(upload, /x-upload-token/, 'raw upload must use the prepared upload token');
assert.match(api, /listMiniappResumeAttachments[\s\S]*deleteMiniappResumeAttachment[\s\S]*downloadMiniappResumeAttachment/, 'API adapter must support list, delete, and controlled download');
assert.match(adapter, /listResumeAttachments[\s\S]*deleteResumeAttachment[\s\S]*downloadResumeAttachment/, 'resume facade must expose attachment management');
assert.doesNotMatch(adapter, /createResumeAttachment/, 'adapter must not keep an unauthenticated attachment create path');
console.info('miniapp resume attachment token submit verification passed');
