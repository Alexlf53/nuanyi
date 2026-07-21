import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
[
  'src/features/platform-pages/settings/accounts-page.tsx',
  'src/features/platform-pages/settings/admin-account-client.ts',
  'src/app/settings/accounts/page.tsx',
].forEach((file) => {
  const path = join(projectRoot, file);
  if (!existsSync(path)) {
    throw new Error(`account runtime file is missing: ${file}`);
  }
});

const client = readFileSync(join(projectRoot, 'src/features/platform-pages/settings/admin-account-client.ts'), 'utf8');
if (!client.includes('params.set(\'page\'') || !client.includes('params.set(\'pageSize\'')) {
  throw new Error('Account client must send explicit server pagination parameters.');
}

console.log('admin account page pagination boundary guard passed');
