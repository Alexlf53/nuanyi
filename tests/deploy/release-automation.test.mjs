import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '../..');
const releaseScriptPath = resolve(root, 'deploy/release/nuanyi-release.sh');
const clientScriptPath = resolve(root, 'scripts/deploy-production.sh');

function source(path) {
  assert.equal(existsSync(path), true, `缺少发布文件：${path}`);
  return readFileSync(path, 'utf8');
}

test('发布脚本为四端维护独立运行链接', () => {
  const releaseScript = source(releaseScriptPath);

  for (const link of ['api-live', 'enterprise-live', 'admin-live', 'marketing-live']) {
    assert.match(releaseScript, new RegExp(`\\$ROOT_DIR/${link}`));
  }
  assert.doesNotMatch(releaseScript, /LIVE_LINK=/);
  assert.match(releaseScript, /switch_target_to_release/);
  assert.match(releaseScript, /restore_targets/);
  assert.match(releaseScript, /preflight_target/);
  assert.doesNotMatch(releaseScript, /dependency-cache/);
  assert.doesNotMatch(releaseScript, /cp -al/);
  assert.match(releaseScript, /as_nuanyi_in/);
  assert.match(releaseScript, /getent passwd nuanyi/);
  assert.match(releaseScript, /cd "\$1"; shift; exec "\$@"/);
  assert.match(releaseScript, /CI=true/);
  assert.match(releaseScript, /install_dependencies/);
  assert.doesNotMatch(releaseScript, /reuse_or_install_dependencies/);
  assert.doesNotMatch(releaseScript, /Reused node_modules/);
  assert.doesNotMatch(releaseScript, /HOME=\/home\/nuanyi/);
  assert.doesNotMatch(releaseScript, /pnpm --dir "\$release_dir"/);
  assert.match(releaseScript, /\[\[ ! -e "\$SOURCE_REPO\/\.git" \]\]/);
  assert.doesNotMatch(releaseScript, /\[\[ ! -d "\$SOURCE_REPO\/\.git" \]\]/);
});

test('systemd 服务分别指向对应的运行链接', () => {
  const services = [
    ['nuanyi-api.service', 'api-live', 'EnvironmentFile=/etc/nuanyi/api.env'],
    ['nuanyi-enterprise.service', 'enterprise-live', '3002'],
    ['nuanyi-admin.service', 'admin-live', '3003'],
  ];

  for (const [serviceFile, liveDirectory, runtimeSetting] of services) {
    const service = source(resolve(root, 'deploy/systemd', serviceFile));
    assert.match(service, new RegExp(`WorkingDirectory=/srv/nuanyi/${liveDirectory}`));
    assert.match(service, new RegExp(`/srv/nuanyi/${liveDirectory}`));
    assert.match(service, new RegExp(runtimeSetting));
  }
});

test('本机入口安装运行时文件，并提供按端回滚', () => {
  const clientScript = source(clientScriptPath);

  assert.match(clientScript, /deploy\/systemd\/nuanyi-api\.service/);
  assert.match(clientScript, /deploy\/systemd\/nuanyi-enterprise\.service/);
  assert.match(clientScript, /deploy\/systemd\/nuanyi-admin\.service/);
  assert.match(clientScript, /rollback <api\|enterprise\|admin\|marketing\|all> <release-directory>/);
  assert.match(clientScript, /preflight <api\|enterprise\|admin\|marketing\|all>/);
  assert.match(clientScript, /\$REMOTE_RELEASE_SCRIPT preflight \$target/);
  assert.match(clientScript, /install_runtime_unit "\$target"/);
  assert.match(clientScript, /Local main differs from origin\/main; push first/);
});
