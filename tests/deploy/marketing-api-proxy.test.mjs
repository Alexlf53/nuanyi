import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { resolve } from 'node:path';

const nginxConfigPath = resolve(
  import.meta.dirname,
  '../../deploy/nginx/nuanyi-demo.conf',
);

test('官网 HTTPS 虚拟主机将营销线索 API 代理到 Nest 服务', () => {
  assert.equal(existsSync(nginxConfigPath), true, '缺少官网 nginx 部署配置');

  const nginxConfig = readFileSync(nginxConfigPath, 'utf8');
  const wwwHttpsServer =
    nginxConfig.match(
      /server \{[\s\S]*?listen 443 ssl;[\s\S]*?server_name www\.alexlf\.ccwu\.cc;[\s\S]*?\n\}/,
    )?.[0] ?? '';

  assert.match(
    wwwHttpsServer,
    /location \^~ \/api\/ \{[\s\S]*?proxy_pass http:\/\/127\.0\.0\.1:3001;/,
  );
  assert.match(
    wwwHttpsServer,
    /ssl_certificate \/etc\/letsencrypt\/live\/www\.alexlf\.ccwu\.cc\/fullchain\.pem;/,
  );
  assert.match(
    wwwHttpsServer,
    /ssl_certificate_key \/etc\/letsencrypt\/live\/www\.alexlf\.ccwu\.cc\/privkey\.pem;/,
  );
});
