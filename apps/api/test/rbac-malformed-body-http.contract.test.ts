import 'reflect-metadata';
import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';

async function main() {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  try {
    const baseUrl = await app.getUrl();
    const requests = [
      ['/api/v1/admin/settings/roles/service_staff', { 'x-admin-session-account-id': 'admin-malformed', 'x-admin-session-role-code': 'platform_admin' }],
      ['/api/v1/enterprise/roles/enterprise_admin', { 'x-enterprise-session-company-id': 'company-malformed', 'x-enterprise-session-account-id': 'enterprise-malformed', 'x-enterprise-session-role-code': 'enterprise_admin' }],
    ] as const;
    for (const [path, headers] of requests) {
      for (const body of [undefined, 'null', '{}']) {
        const response = await fetch(`${baseUrl}${path}`, { method: 'PUT', headers: { ...headers, 'content-type': 'application/json' }, body });
        assert.equal(response.status, 400);
        const result = await response.json() as { success: boolean; error: { code: string } };
        assert.equal(result.success, false, JSON.stringify(result));
        assert.match(result.error.code, /(?:RBAC_INVALID_BODY|API_JSON_BODY_INVALID)/);
      }
    }
  } finally { await app.close(); }
}
void main().then(() => console.log('rbac malformed body http contract passed'));
