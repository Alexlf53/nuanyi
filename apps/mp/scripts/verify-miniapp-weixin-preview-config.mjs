import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const appJsonPath = join(projectRoot, 'dist/build/mp-weixin/app.json');

assert.equal(existsSync(appJsonPath), true, 'mp-weixin app.json must exist after build');

const appJson = JSON.parse(readFileSync(appJsonPath, 'utf8'));

assert.equal(
  Array.isArray(appJson.subPackages),
  true,
  'mp-weixin app.json must expose subPackages as an array for WeChat DevTools preview compatibility'
);

console.info('miniapp weixin preview config verification passed');
