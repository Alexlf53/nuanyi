import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jobClient = readFileSync(join(root, 'src/features/enterprise-pages/jobs/job-api-client.ts'), 'utf8');

assert.doesNotMatch(jobClient, /ponytail|Keep that slice client-side/);
assert.match(jobClient, /API 尚不能表达完整“待上架”切片/);

console.log('enterprise comment hygiene verification passed');
