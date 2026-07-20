import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const page = readFileSync(join(root, 'src/features/platform-pages/settings/configs-page.tsx'), 'utf8');
const client = readFileSync(join(root, 'src/features/platform-pages/settings/system-config-api.ts'), 'utf8');

[
  'fetchSystemConfigs',
  'updateSystemConfig',
  'SearchCard',
  'pagination={{ current: data.pagination.page',
  'AdminInlineLoadingState',
  'expectedUpdatedAt',
].forEach((token) => {
  if (!page.includes(token)) throw new Error(`system config runtime page missing: ${token}`);
});

[
  '/admin/system-configs?',
  '/admin/system-configs/${encodeURIComponent(key)}',
  'module',
  "method: 'PUT'",
  'includeAdminSessionHeader: true',
].forEach((token) => {
  if (!client.includes(token)) throw new Error(`system config api client missing: ${token}`);
});

['系统配置 API 尚未接入', 'UI mock', '<Button disabled', '<Input disabled', '<Select disabled'].forEach((token) => {
  if (page.includes(token)) throw new Error(`system config page must not retain static state: ${token}`);
});

console.log('admin config runtime truth guard passed');
