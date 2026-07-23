import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-api.ts', 'utf8');
const board = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-board.tsx', 'utf8');
const contract = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-contract.ts', 'utf8');
const route = readFileSync('src/app/(enterprise)/candidates/by-job/page.tsx', 'utf8');

assert.match(api, /enterprise\/candidates\/by-job/);
assert.match(api, /EnterpriseCandidateByJobListResponseDto/);
assert.match(api, /enterprise\/candidates\/by-job\/\$\{encodeURIComponent\(candidateId\)\}/);
assert.match(contract, /EnterpriseCandidateByJobQueryDto/);
assert.match(board, /jobOptions/);
assert.match(board, /activeJobId/);
assert.match(board, /matchType/);
assert.match(board, /精确匹配/);
assert.match(board, /扩展匹配/);
assert.match(board, /value: 'updated_at'/);
assert.match(board, /pagination/);
assert.match(board, /Button href="\/jobs"/);
assert.match(board, /getEnterpriseTalentByJobDetail/);
assert.match(board, /detailRequestIdRef/);
assert.match(board, /detailRequestIdRef\.current !== requestId/);
assert.match(board, /detailRequestIdRef\.current === requestId/);
assert.match(board, /function closeDetail\(\)/);
assert.match(board, /detailRequestIdRef\.current \+= 1/);
assert.match(board, /查看简历/);
assert.doesNotMatch(board, /getEnterpriseCandidate|listEnterpriseCandidates|加入待定/);
assert.doesNotMatch(api, /`\/enterprise\/candidates\/\$\{encodeURIComponent\(candidateId\)\}`/);
assert.match(board, /formatEnterpriseJobTime\(row\.updatedAt\)/);
assert.doesNotMatch(board, /\.filter\(|\.slice\(/);
assert.match(route, /TalentJobSearchBoard/);

console.log('enterprise talent job search guard passed');
