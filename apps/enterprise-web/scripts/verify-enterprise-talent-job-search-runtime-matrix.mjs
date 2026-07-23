import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const matrix = readFileSync('src/features/enterprise-pages/talent-job-search/__tests__/talent-job-search-runtime-matrix.test.ts', 'utf8');
const api = readFileSync('src/features/enterprise-pages/talent-job-search/talent-job-search-api.ts', 'utf8');

assert.match(matrix, /runtime-matrix-token/);
assert.match(matrix, /127\.0\.0\.1:3001/);
assert.match(matrix, /searchEnterpriseTalentByJob/);
assert.match(matrix, /addEnterpriseTalentByJobShortlist/);
assert.match(matrix, /first\.items\[0\]\?\.shortlisted, false/);
assert.match(matrix, /refreshed\.items\[0\]\?\.shortlisted, true/);
assert.match(matrix, /repeated\.created, false/);
assert.match(matrix, /status === 403/);
assert.match(matrix, /status === 401/);
assert.match(matrix, /calls\.filter\([\s\S]*by-job\?/);
assert.doesNotMatch(matrix, /getEnterpriseTalentByJobShortlist/);
assert.match(api, /shortlisted: item\.shortlisted/);
assert.doesNotMatch(api, /getEnterpriseTalentByJobShortlist|status === 404/);

console.log('enterprise talent job search runtime matrix guard passed');
