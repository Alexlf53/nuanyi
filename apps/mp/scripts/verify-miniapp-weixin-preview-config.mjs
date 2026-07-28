import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const appJsonPath = join(projectRoot, 'dist/build/mp-weixin/app.json');
const projectConfigPath = join(projectRoot, 'dist/build/mp-weixin/project.config.json');
const projectPrivateConfigPath = join(projectRoot, 'dist/build/mp-weixin/project.private.config.json');

assert.equal(existsSync(appJsonPath), true, '验证环境未准备：请先运行 pnpm --filter @nuanyi/mp build:mp-weixin，再校验 mp-weixin app.json');
assert.equal(existsSync(projectConfigPath), true, '验证环境未准备：请先运行 pnpm --filter @nuanyi/mp build:mp-weixin，再校验 mp-weixin project.config.json');
assert.equal(existsSync(projectPrivateConfigPath), true, '验证环境未准备：请先运行 pnpm --filter @nuanyi/mp build:mp-weixin，再校验 mp-weixin project.private.config.json');

const appJson = JSON.parse(readFileSync(appJsonPath, 'utf8'));

assert.equal(
  Array.isArray(appJson.subPackages),
  true,
  'mp-weixin app.json must expose subPackages as an array for WeChat DevTools preview compatibility'
);
assert.equal(
  Array.isArray(appJson.subpackages),
  true,
  'mp-weixin app.json must expose subpackages as an array for older WeChat DevTools preview compatibility'
);
assert.equal(
  appJson.lazyCodeLoading,
  'requiredComponents',
  'mp-weixin app.json must enable required component lazy loading for WeChat DevTools'
);

function assertLaunchCondition(configPath) {
  const config = JSON.parse(readFileSync(configPath, 'utf8'));
  const miniprogram = config.condition?.miniprogram;

  assert.equal(typeof miniprogram, 'object', `${configPath} must expose condition.miniprogram`);
  assert.equal(miniprogram.current, 0, `${configPath} must select a concrete launch condition`);
  assert.equal(Array.isArray(miniprogram.list), true, `${configPath} must expose miniprogram launch list`);
  assert.equal(
    miniprogram.list[0]?.pathName,
    'pages/jobs/index',
    `${configPath} must provide a concrete default launch page so DevTools hot reload does not read undefined.subPackages`
  );
  assert.equal(config.setting?.minified, true, `${configPath} must enable JS minification for WeChat DevTools`);
}

assertLaunchCondition(projectConfigPath);
assertLaunchCondition(projectPrivateConfigPath);

console.info('miniapp weixin preview config verification passed');
