import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const filterBarPath = join(root, 'src/features/enterprise-pages/filters/enterprise-filter-bar.tsx');
const filterConfigs = [
  'src/features/enterprise-pages/jobs-management-board.config.tsx',
  'src/features/enterprise-pages/applications-management-board.config.tsx',
  'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
];

if (!existsSync(filterBarPath)) {
  throw new Error('Enterprise FilterBar must exist');
}

const filterBar = readFileSync(filterBarPath, 'utf8');
['EnterpriseSearchCard', 'children: ReactNode', 'onReset', 'htmlType="submit"'].forEach((token) => {
  if (!filterBar.includes(token)) throw new Error(`Enterprise FilterBar must retain ${token}`);
});

filterConfigs.forEach((path) => {
  const content = readFileSync(join(root, path), 'utf8');
  if (!content.includes('EnterpriseFilterBar')) throw new Error(`${path} must use Enterprise FilterBar`);
  if (content.includes('EnterpriseSearchCard<')) throw new Error(`${path} must not wrap fields with EnterpriseSearchCard directly`);
});

console.log('enterprise filter bar boundary passed');
