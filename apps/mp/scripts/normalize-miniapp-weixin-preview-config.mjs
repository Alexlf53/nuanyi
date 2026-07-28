import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const appJsonPath = join(projectRoot, 'dist/build/mp-weixin/app.json');
const projectConfigPath = join(projectRoot, 'dist/build/mp-weixin/project.config.json');
const projectPrivateConfigPath = join(projectRoot, 'dist/build/mp-weixin/project.private.config.json');
const appJson = JSON.parse(readFileSync(appJsonPath, 'utf8'));

if (!Array.isArray(appJson.subPackages)) {
  appJson.subPackages = [];
}
if (!Array.isArray(appJson.subpackages)) {
  appJson.subpackages = [];
}
appJson.lazyCodeLoading = 'requiredComponents';

writeFileSync(`${appJsonPath}`, `${JSON.stringify(appJson, null, 2)}\n`);

function normalizeProjectCondition(configPath) {
  const config = existsSync(configPath) ? JSON.parse(readFileSync(configPath, 'utf8')) : {};
  const setting = config.setting && typeof config.setting === 'object' ? config.setting : {};
  const condition = config.condition && typeof config.condition === 'object' ? config.condition : {};
  const miniprogram = condition.miniprogram && typeof condition.miniprogram === 'object' ? condition.miniprogram : {};
  const list = Array.isArray(miniprogram.list) ? miniprogram.list : [];
  const launchItem = {
    id: 0,
    name: '职位首页',
    pathName: 'pages/jobs/index',
    query: '',
    scene: null,
  };

  const nextList = list.length > 0 ? list : [launchItem];
  if (!nextList[0] || typeof nextList[0] !== 'object') {
    nextList[0] = launchItem;
  } else {
    nextList[0] = {
      ...launchItem,
      ...nextList[0],
      pathName: launchItem.pathName,
      query: typeof nextList[0].query === 'string' ? nextList[0].query : '',
    };
  }

  config.condition = {
    ...condition,
    miniprogram: {
      ...miniprogram,
      current: 0,
      list: nextList,
    },
  };
  config.setting = {
    ...setting,
    minified: true,
  };

  writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
}

normalizeProjectCondition(projectConfigPath);
normalizeProjectCondition(projectPrivateConfigPath);

console.info('normalized mp-weixin preview config');
