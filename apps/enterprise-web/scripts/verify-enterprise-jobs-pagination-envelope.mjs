import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const client = readFileSync(join(root, 'src/features/enterprise-pages/jobs/job-api-client.ts'), 'utf8');
const mapper = readFileSync(join(root, 'src/features/enterprise-pages/jobs/job-mapper.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/jobs-management-board.tsx'), 'utf8');

assert.match(mapper, /pagination\?: \{ totalItems\?: number; page\?: number; pageSize\?: number \}/);
assert.match(client, /data\.pagination\.totalItems/);
assert.match(client, /data\.pagination\.page/);
assert.match(client, /data\.pagination\.pageSize/);
assert.match(client, /data\.statusCounts === undefined/);
assert.doesNotMatch(client, /data\.total|data\.page(?!Size)|data\.pageSize/);
assert.match(board, /dataSource=\{jobs\}/);
assert.match(board, /const total = pageInfo\.total/);
assert.doesNotMatch(board, /filteredJobs|filteredJobs\.length|EnterpriseCountTabs/);
assert.match(board, /loadJobs\(\{ \.\.\.submittedQuery, page \}\)/);
assert.match(board, /loadJobs\(submittedQuery, \{ showErrorMessage: false \}\)/);

console.log('enterprise jobs pagination envelope verification passed');
