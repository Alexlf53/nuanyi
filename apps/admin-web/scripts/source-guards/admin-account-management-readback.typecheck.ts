import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const settingsRoot = join(projectRoot, 'src/features/platform-pages/settings');

if (existsSync(join(settingsRoot, 'accounts-page.tsx')) || existsSync(join(settingsRoot, 'admin-account-client.ts'))) {
  throw new Error('Account management must not be exposed before a formal account API contract exists.');
}

const settingsSources = ['roles-page.tsx', 'configs-page.tsx', 'logs-page.tsx']
  .map((file) => readFileSync(join(settingsRoot, file), 'utf8'))
  .join('\n');

for (const forbidden of ['/api/v1/admin/accounts', 'accountRows', 'account mock', 'localStorage']) {
  if (settingsSources.includes(forbidden)) {
    throw new Error(`Settings must not fake account management through ${forbidden}`);
  }
}

console.log('admin account management readback stop line passed: formal account API contract is absent');
