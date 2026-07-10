import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const viteConfig = readFileSync(join(import.meta.dirname, '..', 'vite.config.ts'), 'utf8');

if (!/scss:\s*\{[\s\S]*api:\s*['"]modern-compiler['"]/.test(viteConfig)) {
  throw new Error('miniapp Vite config must use the modern Sass compiler API');
}

console.info('miniapp modern Sass API verification passed');
