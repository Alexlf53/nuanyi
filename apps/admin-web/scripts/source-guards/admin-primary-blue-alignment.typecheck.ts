import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const providerSource = readFileSync(join(projectRoot, 'src/app/antd-provider.tsx'), 'utf8');
const globalStyles = readFileSync(join(projectRoot, 'src/app/globals.css'), 'utf8');

[
  "colorPrimary: '#1677FF'",
  "colorInfo: '#1677FF'",
].forEach((token) => {
  if (!providerSource.includes(token)) {
    throw new Error(`admin Ant Design provider must keep the default primary blue token: ${token}`);
  }
});

[
  '--admin-primary: #1677ff;',
  '--admin-primary-bg: #e6f4ff;',
].forEach((token) => {
  if (!globalStyles.includes(token)) {
    throw new Error(`admin global styles must keep the primary blue token: ${token}`);
  }
});

if (/#1a55e3|#eaf1ff/i.test(`${providerSource}\n${globalStyles}`)) {
  throw new Error('admin primary blue styles must not retain the legacy #1A55E3 family.');
}

console.log('admin primary blue alignment guard passed');
