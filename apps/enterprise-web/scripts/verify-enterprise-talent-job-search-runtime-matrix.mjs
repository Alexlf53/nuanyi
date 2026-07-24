import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const matrix = readFileSync('src/features/enterprise-pages/talent-job-search/__tests__/talent-job-search-runtime-matrix.test.ts', 'utf8');
const api = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-api.ts', 'utf8');
const board = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-board.tsx', 'utf8');

assert.match(matrix, /enterprise\/auth\/login\/password/);
assert.match(matrix, /127\.0\.0\.1:3001/);
assert.match(matrix, /baseUrl: apiBaseUrl/);
assert.match(matrix, /sessionContext/);
assert.match(matrix, /searchEnterpriseTalentByJob/);
assert.match(matrix, /addEnterpriseTalentByJobShortlist/);
assert.match(matrix, /shortlisted === 'boolean'/);
assert.match(matrix, /refreshed\.items\.find\([\s\S]*shortlisted,\n\s*true/);
assert.match(matrix, /secondWrite[\s\S]*created, false/);
assert.match(matrix, /13812345679/);
assert.match(matrix, /readonlyWrite\.status, 403/);
assert.match(matrix, /readonlyList\.status, 403/);
assert.match(matrix, /status === 401/);
assert.match(matrix, /startEnterpriseTalentRuntimeServiceUnavailableFixture/);
assert.match(matrix, /kind === 'unavailable'/);
assert.match(matrix, /status === 503/);
assert.doesNotMatch(matrix, /globalThis\.fetch\s*=|jsonResponse|synthetic|shortlist = false|roleCode/);
assert.doesNotMatch(matrix, /getEnterpriseTalentByJobShortlist/);
assert.match(api, /shortlisted: item\.shortlisted/);
assert.doesNotMatch(api, /getEnterpriseTalentByJobShortlist|status === 404/);
assert.match(board, /shortlistRequestIdsRef/);
assert.match(board, /writeResult\.shortlist\.candidateId !== candidateId/);
assert.match(board, /shortlistRequestIdsRef\.current\.get\(candidateId\) !== requestId/);
assert.match(board, /function invalidateShortlistRequests\(\)/);
assert.match(board, /detailRequestIdRef\.current !== requestId/);
assert.match(board, /detailRequestIdRef\.current \+= 1/);

console.log('enterprise talent job search runtime matrix guard passed');
