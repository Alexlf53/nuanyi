import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const files = {
  client: 'src/features/platform-pages/settings/admin-account-client.ts',
  page: 'src/features/platform-pages/settings/accounts-page.tsx',
  route: 'src/app/settings/accounts/page.tsx',
  shell: 'src/features/admin-shell.tsx',
} as const;

Object.values(files).forEach((file) => {
  if (!existsSync(join(root, file))) {
    throw new Error(`Account pagination runtime file is missing: ${file}`);
  }
});

const source = Object.fromEntries(
  Object.entries(files).map(([key, file]) => [key, readFileSync(join(root, file), 'utf8')]),
) as Record<keyof typeof files, string>;

[
  ['client', '/api/v1/admin/settings/accounts'],
  ['client', "params.set('page'"],
  ['client', "params.set('pageSize'"],
  ['client', 'totalItems'],
  ['page', 'pagination.totalItems'],
  ['page', 'onChange={handleTableChange}'],
  ['page', 'showSizeChanger: true'],
  ['route', 'AccountsPage'],
  ['shell', "path: '/settings/accounts'"],
].forEach(([key, token]) => {
  if (!source[key as keyof typeof source].includes(token)) {
    throw new Error(`Account pagination runtime must keep ${token}`);
  }
});

if (!source.page.includes('extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>新增账号</Button>}')) {
  throw new Error('Account creation action must be rendered in the account list card extra area');
}

if (source.page.includes('<Space direction=')) {
  throw new Error('Account page must not use the deprecated Space direction prop');
}

[
  'items.length',
  'pagination={false}',
  'mock',
  'fixture',
].forEach((token) => {
  if (source.client.includes(token) || source.page.includes(token)) {
    throw new Error(`Account pagination runtime must not use ${token}`);
  }
});

console.log('admin account pagination runtime guard passed');
