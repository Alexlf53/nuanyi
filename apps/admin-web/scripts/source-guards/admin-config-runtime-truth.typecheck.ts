import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const shell = readFileSync(join(root, 'src/features/admin-shell.tsx'), 'utf8');

if (shell.includes("path: '/settings/configs'")) throw new Error('System config route must stay unavailable without API contract.');
if (existsSync(join(root, 'src/app/settings/configs/page.tsx'))) throw new Error('System config app route must stay unavailable without API contract.');

console.log('admin config route stop-line guard passed');
