import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const headers = (companyId: string) => ({ 'content-type': 'application/json', 'x-enterprise-session-company-id': companyId, 'x-enterprise-session-account-id': `account-${companyId}`, 'x-enterprise-session-role-code': 'enterprise_admin' });
async function boot() { const app = await NestFactory.create(AppModule, { logger: false }); app.setGlobalPrefix('api/v1'); await app.listen(0, '127.0.0.1'); return { app, url: await app.getUrl(), prisma: app.get(PrismaService) }; }
async function json<T>(url: string, path: string, init?: RequestInit) { const response = await fetch(`${url}${path}`, init); return { status: response.status, body: await response.json() as T }; }

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header'; process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const a = `company-content-${randomUUID()}`; const b = `company-content-${randomUUID()}`;
  let first = await boot(); let second: Awaited<ReturnType<typeof boot>> | undefined;
  try {
    const initial = await json<any>(first.url, '/api/v1/enterprise/company/profile/content', { headers: headers(a) });
    assert.equal(initial.status, 200, JSON.stringify(initial.body)); assert.deepEqual(initial.body.data.benefitCodes, []); assert.equal(initial.body.data.companyId, a);
    const saved = await json<any>(first.url, '/api/v1/enterprise/company/profile/content', { method: 'PATCH', headers: headers(a), body: JSON.stringify({ benefitCodes: ['future-code'], introduction: { overview: '立即公开' }, workSchedule: { start: '09:00' } }) });
    assert.equal(saved.status, 200); assert.equal(saved.body.data.introduction.overview, '立即公开');
    assert.equal(await first.prisma.companyProfileContent.count({ where: { companyId: a } }), 1);
    assert.equal(await first.prisma.companyOnboardingAuditTask.count({ where: { companyId: a } }), 0);
    const isolated = await json<any>(first.url, '/api/v1/enterprise/company/profile/content', { headers: headers(b) });
    assert.equal(isolated.status, 200); assert.deepEqual(isolated.body.data.benefitCodes, []);
    await first.app.close(); second = await boot();
    const reread = await json<any>(second.url, '/api/v1/enterprise/company/profile/content', { headers: headers(a) });
    assert.equal(reread.status, 200); assert.deepEqual(reread.body.data.benefitCodes, ['future-code']); assert.equal(reread.body.data.introduction.overview, '立即公开');
  } finally { await second?.prisma.companyProfileContent.deleteMany({ where: { companyId: { in: [a, b] } } }); await second?.app.close(); await first.app.close().catch(() => undefined); }
}
void main().then(() => console.log('company profile content postgres http contract passed')).catch((error) => { console.error(error); process.exitCode = 1; });
