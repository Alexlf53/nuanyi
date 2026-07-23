import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const adapterFiles = [
  'miniapp-administrative-division-api.ts',
  'miniapp-application-api.ts',
  'miniapp-auth-client.ts',
  'miniapp-company-detail-api.ts',
  'miniapp-disability-certification-api.ts',
  'miniapp-interview-api.ts',
  'miniapp-job-api.ts',
  'miniapp-message-api.ts',
  'miniapp-preference-api.ts',
  'miniapp-resume-api.ts',
  'miniapp-resume-attachment-read-api.ts',
  'miniapp-resume-attachment-upload-api.ts',
];
const protectedFiles = new Set([
  'miniapp-application-api.ts', 'miniapp-disability-certification-api.ts', 'miniapp-interview-api.ts',
  'miniapp-message-api.ts', 'miniapp-preference-api.ts', 'miniapp-resume-api.ts',
  'miniapp-resume-attachment-read-api.ts', 'miniapp-resume-attachment-upload-api.ts',
]);
const fileUploadSource = read('src/adapters/miniapp-file-upload.ts');

for (const file of adapterFiles) {
  const source = read(`src/adapters/${file}`);
  const lines = source.split('\n');
  lines.forEach((line, index) => {
    if (!/mpRequest(?:<[^>]+>)?\(\{|await mpRequest(?:<[^>]+>)?\(\{/.test(line)) return;
    const window = lines.slice(index, index + 24).join('\n');
    assert.match(window, /auth:\s*'(?:protected|anonymous)'/, `${file}:${index + 1} must explicitly declare auth policy`);
    if (protectedFiles.has(file)) assert.match(window, /auth:\s*'protected'/, `${file}:${index + 1} must use protected recovery`);
  });
}

assert.match(read('src/adapters/miniapp-job-api.ts'), /auth: 'anonymous'/, 'public jobs must remain anonymous');
assert.match(read('src/adapters/miniapp-administrative-division-api.ts'), /auth: 'anonymous'/, 'public dictionaries must remain anonymous');
assert.match(read('src/adapters/miniapp-company-detail-api.ts'), /auth: 'anonymous'/, 'public company detail must remain anonymous');
assert.match(read('src/adapters/mp-request.ts'), /options\.auth === 'protected'/, 'request seam must recover only explicit protected requests');
assert.doesNotMatch(read('src/pages/jobs/index.vue'), /statusCode\s*===\s*401|response\.statusCode/, 'pages must not own 401 branching');

assert.match(fileUploadSource, /import \{ recoverMiniappSessionFrom401 \} from '\.\/miniapp-session-recovery';/,
  'file download must use the static recovery seam');
assert.match(fileUploadSource, /downloadMiniappFile\(url: string, auth: MiniappFileRequestAuth, header: Record<string, string>\)/,
  'file download must explicitly declare auth policy');
assert.match(fileUploadSource, /statusCode === 401 && auth === 'protected'[\s\S]*recoverMiniappSessionFrom401\(\)/,
  'protected download 401 must recover the session');
assert.doesNotMatch(fileUploadSource, /statusCode === 401 && header\.Authorization/,
  'download must not infer protected policy from Authorization header');
assert.match(read('src/adapters/miniapp-resume-attachment-read-api.ts'), /downloadMiniappFile\([\s\S]*'protected'/,
  'resume attachment download must select protected policy');
const uploadStart = fileUploadSource.indexOf('export async function uploadMiniappPreparedFile');
const downloadStart = fileUploadSource.indexOf('export function downloadMiniappFile');
const uploadFunction = fileUploadSource.slice(uploadStart, downloadStart);
assert.match(uploadFunction, /x-upload-token/);
assert.doesNotMatch(uploadFunction, /recoverMiniappSessionFrom401|statusCode === 401/,
  'upload-token requests must never clear the user session');

console.info('miniapp protected adapter coverage verification passed');
