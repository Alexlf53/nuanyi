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

console.info('miniapp protected adapter coverage verification passed');
