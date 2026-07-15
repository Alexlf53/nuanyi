import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const board = readFileSync(join(root, 'src/features/enterprise-pages/accounts-management-board.tsx'), 'utf8');

assert.match(board, /const \[rawAccounts, setRawAccounts\] = useState<AccountRow\[]>\(\[\]\);/);
assert.match(board, /const \[accountFilters, setAccountFilters\] = useState<AccountFilterValues>\(DEFAULT_ACCOUNT_FILTER_VALUES\);/);
assert.match(board, /const accounts = useMemo\(\(\) => applyAccountFilters\(rawAccounts, accountFilters\), \[rawAccounts, accountFilters\]\);/);
assert.match(board, /form=\{filterForm\}/);
assert.match(board, /name="keyword" label="账号关键词"/);
assert.match(board, /<Button type="primary" icon=\{<FileSearchOutlined \/>\} htmlType="submit">/);
assert.match(board, /filterForm\.resetFields\(\);[\s\S]*setAccountFilters\(DEFAULT_ACCOUNT_FILTER_VALUES\);/);
assert.match(board, /dataSource=\{accounts\}/);
assert.match(board, /accountReminderItems = useMemo/);
assert.match(board, /accounts\.filter\(\(account\) => account\.status === '待激活'\)\.length/);
assert.match(board, /applyAccountFilters\(accounts: AccountRow\[], filters: AccountFilterValues\)/);
assert.doesNotMatch(board, /placeholder="全部角色"/);
assert.doesNotMatch(board, /placeholder="全部状态"/);
assert.doesNotMatch(board, /secondaryAction=\{\{ label: '刷新列表'/);

console.log('enterprise account filter truth verification passed');
