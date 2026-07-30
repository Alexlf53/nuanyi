import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-api.ts', 'utf8');
const board = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-board.tsx', 'utf8');
const drawer = readFileSync('src/features/enterprise-pages/candidates/candidate-resume-drawer.tsx', 'utf8');
const contract = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-contract.ts', 'utf8');
const route = readFileSync('src/app/(enterprise)/candidates/by-job/page.tsx', 'utf8');

assert.match(api, /enterprise\/candidates\/by-job/);
assert.match(api, /EnterpriseCandidateByJobListResponseDto/);
assert.match(contract, /EnterpriseCandidateByJobQueryDto/);
assert.match(board, /jobOptions/);
assert.match(board, /activeJobId/);
assert.match(board, /精确匹配/);
assert.match(board, /扩展匹配/);
assert.match(board, /pagination/);
assert.match(board, /createTalentJobSearchActionColumn/);
assert.match(board, /CandidateResumeDrawer/);
assert.match(board, /setDetailCandidateId/);
assert.match(drawer, /getEnterpriseCandidate\(candidateId, sessionContext\)/);
assert.match(drawer, /简历详情/);
assert.match(route, /TalentJobSearchBoard/);

console.log('enterprise talent job search guard passed');
