import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/roles-management-board.tsx'), 'utf8');
const client = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-rbac-client.ts'), 'utf8');

assert.match(client, /function buildEnterpriseRoleListPath\(query: EnterpriseRbacListQuery\)/);
assert.match(client, /params\.set\('page', String\(query\.page\)\)/);
assert.match(client, /params\.set\('pageSize', String\(query\.pageSize\)\)/);
assert.match(client, /toEnterpriseRbacListResult\(payload, toEnterpriseRoleRecord\)/);
assert.match(board, /<EnterpriseSearchCard<RoleFilterValues>/);
assert.match(board, /name="keyword" label="角色关键词"/);
assert.match(board, /onChange: \(page\) => void loadRoles\(\{ \.\.\.submittedQueryRef\.current, page \}\)/);
assert.match(board, /useEnterpriseListRequestSequence/);
assert.match(board, /return \(\) => \{[\s\S]*invalidate\(\);/);
assert.doesNotMatch(board, /placeholder="全部状态"/);
assert.doesNotMatch(board, /title: '状态'/);
assert.doesNotMatch(board, /roleStatusColorMap/);
assert.doesNotMatch(board, / 个账号/);
assert.doesNotMatch(board, /pagination=\{\{ pageSize:/);
assert.doesNotMatch(board, /roleSummaries|roleReviewItems|权限复核|最近操作/);

console.log('enterprise role server filter truth verification passed');
