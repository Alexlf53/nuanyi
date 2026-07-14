import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contract = readFileSync(join(root, 'src/features/enterprise-pages/interviews/interview-contract.ts'), 'utf8');
const client = readFileSync(join(root, 'src/features/enterprise-pages/interviews/interview-api-client.ts'), 'utf8');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/interviews/interview-management-adapter.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/interviews-management-board.tsx'), 'utf8');

assert.match(contract, /interface InterviewListResult/);
assert.match(contract, /page: number/);
assert.match(client, /pagination\.totalItems/);
assert.match(client, /page: String\(query\.page/);
assert.match(client, /pageSize: String\(query\.pageSize/);
assert.match(client, /appendSelectQueryParam\(queryParams, 'method', query\.method\)/);
assert.doesNotMatch(client, /\.filter\(\(record\) => matchesInterviewQuery/);
assert.match(adapter, /Promise<InterviewListResult>/);
assert.match(board, /current: pageInfo\.page/);
assert.match(board, /total: pageInfo\.total/);
assert.match(board, /onChange: \(page\) => void loadInterviews\(\{ \.\.\.submittedQuery, page \}\)/);

console.log('enterprise interview pagination readback source verification passed');
