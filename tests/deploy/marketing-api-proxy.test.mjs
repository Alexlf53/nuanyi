import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { resolve } from 'node:path';

const nginxConfigPath = resolve(
  import.meta.dirname,
  '../../deploy/nginx/nuanyi-demo.conf',
);

test('官网将营销线索 API 代理到 Nest 服务', () => {
  assert.equal(existsSync(nginxConfigPath), true, '缺少官网 nginx 部署配置');

  const nginxConfig = readFileSync(nginxConfigPath, 'utf8');
  const wwwServer =
    nginxConfig.match(
      /server \{[\s\S]*?server_name www\.alexlf\.ccwu\.cc;[\s\S]*?\n\}/,
    )?.[0] ?? '';

  assert.match(
    wwwServer,
    /location \^~ \/api\/ \{[\s\S]*?proxy_pass http:\/\/127\.0\.0\.1:3001;/,
  );
});
