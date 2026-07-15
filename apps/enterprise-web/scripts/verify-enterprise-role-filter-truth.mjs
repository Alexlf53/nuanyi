import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/roles-management-board.tsx'), 'utf8');

assert.match(board, /const roleSummaries = useMemo\(\(\) => \[/);
assert.match(board, /value: roles\.length/);
assert.match(board, /value: roles\.reduce\(\(total, role\) => total \+ role\.users, 0\)/);
assert.match(board, /new Set\(roles\.flatMap\(\(role\) => role\.permissions\)\)\.size/);
assert.match(board, /roles\.filter\(\(role\) => role\.status === '停用'\)\.length/);
assert.match(board, /const roleReviewItems = useMemo\(\(\) => \[/);
assert.match(board, /roles\.filter\(\(role\) => role\.users === 0\)\.length/);
assert.match(board, /roles\.filter\(\(role\) => role\.permissions\.length === 0\)\.length/);
assert.match(board, /roles\.filter\(\(role\) => role\.status === '停用'\)\.length/);
assert.match(board, /<Button icon=\{<ReloadOutlined \/>\} onClick=\{\(\) => void loadRoles\(\)\}>/);
assert.match(board, /roleReviewItems\.map\(\(item\) => \(/);

assert.doesNotMatch(board, /primaryAction=\{\{ label: '刷新角色'/);
assert.doesNotMatch(board, /secondaryAction=\{\{ label: '权限预览'/);
assert.doesNotMatch(board, /<EnterpriseSearchCard/);
assert.doesNotMatch(board, /搜索角色名称或权限范围/);
assert.doesNotMatch(board, /placeholder="全部状态"/);
assert.doesNotMatch(board, /placeholder="全部范围"/);
assert.doesNotMatch(board, /查询/);
assert.doesNotMatch(board, />重置</);
assert.doesNotMatch(board, /Badge count=\{1\}/);
assert.doesNotMatch(board, /草稿角色/);
assert.doesNotMatch(board, /待复核变更/);

console.log('enterprise role filter truth verification passed');
