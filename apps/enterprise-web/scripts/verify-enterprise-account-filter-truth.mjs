import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/accounts-management-board.tsx'), 'utf8');
const client = readFileSync(join(root, 'src/features/enterprise-pages/enterprise-rbac-client.ts'), 'utf8');

assert.match(client, /function buildEnterpriseAccountListPath\(query: EnterpriseAccountListQuery\)/);
assert.match(client, /params\.set\('status', query\.status\)/);
assert.match(client, /params\.set\('page', String\(query\.page\)\)/);
assert.match(client, /params\.set\('pageSize', String\(query\.pageSize\)\)/);
assert.match(client, /toEnterpriseRbacListResult\(payload, toEnterpriseAccountRecord\)/);
assert.match(board, /name="keyword" label="账号关键词"/);
assert.match(board, /name="status" label="账号状态"/);
assert.match(board, /value: 'active', label: '启用'/);
assert.match(board, /value: 'disabled', label: '停用'/);
assert.match(board, /onChange: \(page\) => void loadAccounts\(\{ \.\.\.submittedQueryRef\.current, page \}\)/);
assert.match(board, /useEnterpriseListRequestSequence/);
assert.match(board, /return \(\) => \{[\s\S]*invalidate\(\);/);
assert.doesNotMatch(board, /applyAccountFilters/);
assert.doesNotMatch(board, /\.filter\(/);
assert.doesNotMatch(board, /pagination=\{\{ pageSize:/);
assert.doesNotMatch(board, /accountReminderItems|accountSummaries|权限提醒|最近操作/);

console.log('enterprise account server filter truth verification passed');
