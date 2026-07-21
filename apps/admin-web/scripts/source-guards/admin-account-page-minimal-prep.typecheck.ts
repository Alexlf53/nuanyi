import { existsSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
[
  'src/features/platform-pages/settings/accounts-page.tsx',
  'src/features/platform-pages/settings/admin-account-client.ts',
  'src/app/settings/accounts/page.tsx',
].forEach((file) => {
  if (existsSync(join(projectRoot, file))) {
    throw new Error(`account UI must stay unavailable until API pagination contract lands: ${file}`);
  }
});

console.log('admin account page pagination boundary guard passed');
