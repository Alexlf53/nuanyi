import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-api.ts', 'utf8');
const board = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-board.tsx', 'utf8');
const contract = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-contract.ts', 'utf8');
const route = readFileSync('src/app/(enterprise)/candidates/by-job/page.tsx', 'utf8');

assert.match(api, /enterprise\/candidates\/by-job/);
assert.match(api, /EnterpriseCandidateByJobListResponseDto/);
assert.match(contract, /EnterpriseCandidateByJobQueryDto/);
assert.match(board, /jobOptions/);
assert.match(board, /activeJobId/);
assert.match(board, /matchType/);
assert.match(board, /精确匹配/);
assert.match(board, /扩展匹配/);
assert.match(board, /value: 'updated_at'/);
assert.match(board, /pagination/);
assert.match(board, /Button href="\/jobs"/);
assert.doesNotMatch(board, /getEnterpriseCandidate|listEnterpriseCandidates|查看简历|加入待定/);
assert.doesNotMatch(board, /\.filter\(|\.slice\(/);
assert.match(route, /TalentJobSearchBoard/);

console.log('enterprise talent job search guard passed');
