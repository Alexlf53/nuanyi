import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const outputRoot = resolve('dist/build/mp-weixin');
const app = JSON.parse(await readFile(resolve(outputRoot, 'app.json'), 'utf8'));
const subpackages = app.subPackages ?? [];
const packageSizes = new Map([['main', 0], ...subpackages.map(({ root }) => [root, 0])]);

async function collectSize(directory, relative = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryRelative = relative ? `${relative}/${entry.name}` : entry.name;
    const entryPath = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      await collectSize(entryPath, entryRelative);
      continue;
    }

    const subpackage = subpackages.find(({ root }) => entryRelative.startsWith(`${root}/`));
    const packageName = subpackage?.root ?? 'main';
    packageSizes.set(packageName, packageSizes.get(packageName) + (await stat(entryPath)).size);
  }
}

await collectSize(outputRoot);

for (const pagePath of app.pages) {
  await stat(resolve(outputRoot, `${pagePath}.js`));
}

for (const { pagePath } of app.tabBar?.list ?? []) {
  if (!app.pages.includes(pagePath)) {
    throw new Error(`TabBar 页面必须保留在主包：${pagePath}`);
  }
}

for (const { root, pages } of subpackages) {
  for (const pagePath of pages) {
    await stat(resolve(outputRoot, root, `${pagePath}.js`));
  }
}

const maxMainPackageBytes = 1.5 * 1024 * 1024;
const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(3)} MB (${bytes} B)`;
const mainPackageBytes = packageSizes.get('main');

console.info(`main: ${formatSize(mainPackageBytes)}`);
for (const { root } of subpackages) {
  console.info(`${root}: ${formatSize(packageSizes.get(root))}`);
}

if (mainPackageBytes >= maxMainPackageBytes) {
  throw new Error(`微信小程序主包超过 1.5 MB：${formatSize(mainPackageBytes)}`);
}

console.info('miniapp package size verification passed');
