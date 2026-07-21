import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const shell = readFileSync(join(projectRoot, 'src/features/admin-shell.tsx'), 'utf8');

if (shell.includes("path: '/risk'")) throw new Error('Risk route must stay unavailable without API contract.');
if (existsSync(join(projectRoot, 'src/app/risk/page.tsx'))) throw new Error('Risk app route must stay unavailable without API contract.');

console.log('admin risk route stop-line guard passed');
