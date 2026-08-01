import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { resolve } from 'node:path';

const nginxConfigPath = resolve(
  import.meta.dirname,
  '../../deploy/nginx/nuanyi-demo.conf',
);

test('四个域名均保留 HTTPS 虚拟主机和 HTTP 跳转', () => {
  assert.equal(existsSync(nginxConfigPath), true, '缺少官网 nginx 部署配置');

  const nginxConfig = readFileSync(nginxConfigPath, 'utf8');
  const serverBlocks = nginxConfig.split(/^server \{$/m).slice(1);

  for (const host of [
    'api.alexlf.ccwu.cc',
    'qiye.alexlf.ccwu.cc',
    'pingtai.alexlf.ccwu.cc',
    'www.alexlf.ccwu.cc',
  ]) {
    const httpServer = serverBlocks.find(
      (block) =>
        block.includes('listen 80;') && block.includes(`server_name ${host};`),
    );
    const httpsServer = serverBlocks.find(
      (block) =>
        block.includes('listen 443 ssl;') &&
        block.includes(`server_name ${host};`),
    );

    assert.match(httpServer ?? '', /return 301 https:\/\/\$host\$request_uri;/);
    assert.match(
      httpsServer ?? '',
      /ssl_certificate \/etc\/letsencrypt\/live\/api\.alexlf\.ccwu\.cc\/fullchain\.pem;/,
    );
    assert.match(
      httpsServer ?? '',
      /ssl_certificate_key \/etc\/letsencrypt\/live\/api\.alexlf\.ccwu\.cc\/privkey\.pem;/,
    );
    assert.match(
      httpsServer ?? '',
      /include \/etc\/letsencrypt\/options-ssl-nginx\.conf;/,
    );
  }
});

test('官网 HTTPS 虚拟主机将营销线索 API 代理到 Nest 服务', () => {
  const nginxConfig = readFileSync(nginxConfigPath, 'utf8');
  const wwwHttpsServer = nginxConfig
    .split(/^server \{$/m)
    .slice(1)
    .find(
      (block) =>
        block.includes('listen 443 ssl;') &&
        block.includes('server_name www.alexlf.ccwu.cc;'),
    );

  assert.match(
    wwwHttpsServer ?? '',
    /location \^~ \/api\/ \{[\s\S]*?proxy_pass http:\/\/127\.0\.0\.1:3001;/,
  );
});
