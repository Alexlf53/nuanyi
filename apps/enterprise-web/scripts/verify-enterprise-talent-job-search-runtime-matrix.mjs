import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const matrix = readFileSync('src/features/enterprise-pages/talent-job-search/__tests__/talent-job-search-runtime-matrix.test.ts', 'utf8');
const api = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-api.ts', 'utf8');
const board = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-board.tsx', 'utf8');
const drawer = readFileSync('src/features/enterprise-pages/candidates/candidate-resume-drawer.tsx', 'utf8');

assert.match(matrix, /enterprise\/auth\/login\/password/);
assert.match(matrix, /127\.0\.0\.1:3001/);
assert.match(matrix, /baseUrl: apiBaseUrl/);
assert.match(matrix, /sessionContext/);
assert.match(matrix, /searchEnterpriseTalentByJob/);
assert.match(matrix, /readonlyList\.status, 403/);
assert.match(matrix, /status === 401/);
assert.match(matrix, /startEnterpriseTalentRuntimeServiceUnavailableFixture/);
assert.match(matrix, /kind === 'unavailable'/);
assert.match(matrix, /status === 503/);
assert.doesNotMatch(matrix, /globalThis\.fetch\s*=|jsonResponse|synthetic|roleCode/);
assert.match(api, /EnterpriseCandidateByJobListResponseDto/);
assert.match(board, /CandidateResumeDrawer/);
assert.match(drawer, /getEnterpriseCandidate\(candidateId, sessionContext\)/);

console.log('enterprise talent job search runtime matrix guard passed');
