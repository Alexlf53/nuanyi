import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const client = readFileSync(join(root, 'src/features/enterprise-pages/jobs/job-api-client.ts'), 'utf8');
const contract = readFileSync(join(root, 'src/features/enterprise-pages/jobs/job-contract.ts'), 'utf8');
const mapper = readFileSync(join(root, 'src/features/enterprise-pages/jobs/job-mapper.ts'), 'utf8');
const config = readFileSync(join(root, 'src/features/enterprise-pages/jobs-management-board.config.tsx'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/jobs-management-board.tsx'), 'utf8');

assert.match(contract, /statusGroup\?: EnterpriseJobPostingStatusGroup/);
assert.match(contract, /statusCounts: EnterpriseJobPostingStatusCountsDto/);
assert.match(mapper, /statusCounts\?: EnterpriseJobPostingStatusCountsDto/);
assert.match(client, /data\.statusCounts === undefined/);
assert.match(client, /statusCounts: data\.statusCounts/);
assert.match(client, /queryParams\.set\('statusGroup', query\.statusGroup\)/);
assert.doesNotMatch(client, /queryParams\.set\('status', query\.status\)/);
assert.doesNotMatch(client, /toEnterpriseJobApiStatusFilter|auditStatusMap|publishStatusMap/);

assert.match(config, /buildEnterpriseJobStatusTabItems/);
assert.match(config, /statusCounts: EnterpriseJobPostingStatusCountsDto/);
assert.doesNotMatch(config, /getPublishTabCount|matchesPublishTab|getVisibleJobs|sortJobsByActiveTab/);

assert.match(board, /const \[statusCounts, setStatusCounts\]/);
assert.match(board, /setStatusCounts\(result\.statusCounts\)/);
assert.match(board, /<Tabs/);
assert.match(board, /items=\{buildEnterpriseJobStatusTabItems\(statusCounts\)\}/);
assert.match(board, /loadJobs\(buildJobsQuery\(queryForm\.getFieldsValue\(\), statusGroup\)\)/);
assert.match(board, /loadJobs\(\{ \.\.\.submittedQuery, page \}\)/);
assert.doesNotMatch(board, /filteredJobs|\.filter\(\(job\)/);

console.log('enterprise jobs server truth verification passed');
