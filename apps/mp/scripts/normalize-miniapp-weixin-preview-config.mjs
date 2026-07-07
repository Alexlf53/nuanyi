import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const appJsonPath = join(projectRoot, 'dist/build/mp-weixin/app.json');
const appJson = JSON.parse(readFileSync(appJsonPath, 'utf8'));

if (!Array.isArray(appJson.subPackages)) {
  appJson.subPackages = [];
}

writeFileSync(`${appJsonPath}`, `${JSON.stringify(appJson, null, 2)}\n`);

console.info('normalized mp-weixin preview app.json');
