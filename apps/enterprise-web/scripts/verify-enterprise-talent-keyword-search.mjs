import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync('src/features/enterprise-pages/talent-keyword-search/talent-keyword-search-api.ts', 'utf8');
const board = readFileSync('src/features/enterprise-pages/talent-keyword-search/talent-keyword-search-board.tsx', 'utf8');
const contract = readFileSync('src/features/enterprise-pages/talent-keyword-search/talent-keyword-search-contract.ts', 'utf8');
const route = readFileSync('src/app/(enterprise)/candidates/page.tsx', 'utf8');

assert.match(api, /enterprise\/talent-search\/keyword/);
assert.match(api, /EnterpriseTalentKeywordSearchResponseDto/);
assert.match(contract, /EnterpriseTalentKeywordSearchQueryDto/);
for (const field of ['workYears', 'education', 'schools', 'majors', 'disabilityTypes', 'disabilityLevels', 'skills', 'companies', 'salaryMin', 'salaryMax']) {
  assert.match(board, new RegExp(`name=\\"${field}\\"`));
}
assert.match(board, /sort: 'match'/);
assert.match(board, /value: 'updated_at'/);
assert.match(board, /pagination/);
assert.doesNotMatch(board, /getEnterpriseCandidate|listEnterpriseCandidates/);
assert.doesNotMatch(board, /查看简历|Drawer/);
assert.doesNotMatch(board, /加入待定/);
assert.match(route, /TalentKeywordSearchBoard/);

console.log('enterprise talent keyword search guard passed');
