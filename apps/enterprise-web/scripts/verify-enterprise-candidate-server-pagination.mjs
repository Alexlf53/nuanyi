import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contract = readFileSync(join(root, 'src/features/enterprise-pages/candidates/candidate-contract.ts'), 'utf8');
const client = readFileSync(join(root, 'src/features/enterprise-pages/candidates/candidate-api-client.ts'), 'utf8');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/candidates/candidate-management-adapter.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/candidates-management-board.tsx'), 'utf8');

assert.match(contract, /page\?: number/);
assert.match(contract, /pageSize\?: number/);
assert.match(contract, /interface CandidateListResult/);
assert.match(client, /page: String\(query\.page \?\? 1\)/);
assert.match(client, /pageSize: String\(query\.pageSize \?\? 10\)/);
assert.match(client, /total: data\.pagination\.totalItems/);
assert.match(client, /totalPages: data\.pagination\.totalPages/);
assert.match(adapter, /Promise<CandidateListResult>/);
assert.match(board, /current: pageInfo\.page/);
assert.match(board, /total: pageInfo\.total/);
assert.match(board, /totalPages: result\.totalPages/);
assert.match(board, /const submittedFiltersRef = useRef<CandidateQueryFormValues>\(initialCandidateQuery\);/);
assert.match(board, /submittedFiltersRef\.current = filters;/);
assert.match(board, /setSubmittedFilters\(filters\);/);
assert.match(board, /function handlePageChange\(page: number\) \{\s+void loadCandidates\(\{ \.\.\.submittedFiltersRef\.current, page \}\);\s+\}/);
assert.match(board, /onChange: handlePageChange/);
assert.match(board, /page: 1/);
assert.doesNotMatch(board, /candidates\.slice\(/);

console.log('enterprise candidate server pagination verification passed');
