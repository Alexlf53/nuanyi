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
const maxMediaAssetBytes = 200 * 1024;
const mediaAssetPattern = /\.(png|jpe?g|webp|gif|svg|mp3|wav|aac|m4a)$/i;
const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(3)} MB (${bytes} B)`;
const mainPackageBytes = packageSizes.get('main');

async function collectOutputFiles(directory, relative = '') {
  const entries = await readdir(directory, { withFileTypes: true });

  return (await Promise.all(entries.map(async (entry) => {
    const entryRelative = relative ? `${relative}/${entry.name}` : entry.name;
    const entryPath = resolve(directory, entry.name);

    if (entry.isDirectory()) {
      return collectOutputFiles(entryPath, entryRelative);
    }

    return [{ path: entryPath, relative: entryRelative }];
  }))).flat();
}

const outputFiles = await collectOutputFiles(outputRoot);
const thirdPartyLicenses = await readFile(resolve(outputRoot, 'THIRD_PARTY_LICENSES.txt'), 'utf8');

if (!thirdPartyLicenses.includes('@vue/shared v3.4.21') || !thirdPartyLicenses.includes('License: MIT')) {
  throw new Error('微信构建产物缺少第三方许可证归属');
}

async function verifyMediaAssets(root, label) {
  const assets = await Promise.all((await collectOutputFiles(root))
    .filter(({ relative }) => mediaAssetPattern.test(relative))
  .map(async ({ path, relative }) => ({ relative, size: (await stat(path)).size })))
    .then((items) => items.filter(({ size }) => size > maxMediaAssetBytes));

  if (assets.length) {
    throw new Error(`${label}图片或音频资源超过 200 KB：${assets.map(({ relative, size }) => `${relative} (${size} B)`).join(', ')}`);
  }

  return (await collectOutputFiles(root)).filter(({ relative }) => mediaAssetPattern.test(relative)).length;
}

const sourceMediaCount = await verifyMediaAssets(resolve('src'), '源码');
const outputMediaCount = await verifyMediaAssets(outputRoot, '微信构建产物');

for (const { path, relative } of outputFiles.filter(({ relative }) => relative.endsWith('.js'))) {
  const source = await readFile(path, 'utf8');

  if (/\/\*|(^|\n)\s*\/\/|\n\s*\n|\n[ \t]{2,}/.test(source)) {
    throw new Error(`微信 JS 产物未压缩：${relative}`);
  }
}

console.info(`main: ${formatSize(mainPackageBytes)}`);
console.info(`media assets: ${sourceMediaCount} source files, ${outputMediaCount} output files, all <= 200 KB`);
console.info('third-party licenses: THIRD_PARTY_LICENSES.txt');
for (const { root } of subpackages) {
  console.info(`${root}: ${formatSize(packageSizes.get(root))}`);
}

if (mainPackageBytes >= maxMainPackageBytes) {
  throw new Error(`微信小程序主包超过 1.5 MB：${formatSize(mainPackageBytes)}`);
}

console.info('miniapp package size verification passed');
