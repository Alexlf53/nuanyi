import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const settingsRoot = join(projectRoot, 'src/features/platform-pages/settings');

const accountFiles = ['accounts-page.tsx', 'admin-account-client.ts'];
accountFiles.forEach((file) => {
  if (!existsSync(join(settingsRoot, file))) {
    throw new Error(`Account management runtime file is missing: ${file}`);
  }
});

const accountSource = accountFiles
  .map((file) => readFileSync(join(settingsRoot, file), 'utf8'))
  .join('\n');

for (const required of ['/api/v1/admin/settings/accounts', 'pagination.totalItems', 'totalItems']) {
  if (!accountSource.includes(required)) {
    throw new Error(`Account management must consume the formal API pagination contract: ${required}`);
  }
}

const settingsSources = ['roles-page.tsx', 'logs-page.tsx']
  .map((file) => readFileSync(join(settingsRoot, file), 'utf8'))
  .join('\n');

for (const forbidden of ['/api/v1/admin/accounts', 'accountRows', 'account mock', 'localStorage']) {
  if (settingsSources.includes(forbidden)) {
    throw new Error(`Settings must not fake account management through ${forbidden}`);
  }
}

console.log('admin account management readback passed: formal account API contract is consumed');
