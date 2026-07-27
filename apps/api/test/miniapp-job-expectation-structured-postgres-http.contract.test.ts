import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type Response<T> = { success: true; data: T };
async function request<T>(baseUrl: string, path: string, init?: RequestInit) { const response = await fetch(`${baseUrl}${path}`, init); return { status: response.status, body: await response.json() as T }; }
function headers(token: string) { return { authorization: `Bearer ${token}`, 'content-type': 'application/json' }; }
async function boot() { assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required'); process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real'; process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1'; const app = await NestFactory.create(AppModule, { logger: false }); app.setGlobalPrefix('api/v1'); await app.listen(0, '127.0.0.1'); return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) }; }
async function session(prisma: PrismaService, baseUrl: string, userId: string, phone: string) { const password = createPasswordHash('Expectation2026'); await prisma.authAccount.create({ data: { surface: 'miniapp', accountKey: userId, userId, phone, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active' } }); const login = await request<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: 'Expectation2026' }) }); assert.equal(login.status, 201); return login.body.token; }

async function main() {
  const suffix = randomUUID(); const userA = `expectation-a-${suffix}`; const userB = `expectation-b-${suffix}`; const phone = String(Date.now()).slice(-9); const runtime = await boot();
  try {
    const tokenA = await session(runtime.prisma, runtime.baseUrl, userA, `13${phone}`); const tokenB = await session(runtime.prisma, runtime.baseUrl, userB, `15${phone}`);
    assert.equal((await request(runtime.baseUrl, '/api/v1/miniapp/job-expectations/standard-jobs?keyword=%E5%AE%A2%E6%9C%8D')).status, 401);
    const search = await request<Response<{ items: Array<{ code: string; name: string }> }>>(runtime.baseUrl, '/api/v1/miniapp/job-expectations/standard-jobs?keyword=%E5%AE%A2%E6%9C%8D', { headers: headers(tokenA) }); assert.equal(search.status, 200); const job = search.body.data.items[0]!; assert.ok(job.code && job.name);
    const provinces = await request<Response<{ items: Array<{ code: string; name: string }> }>>(runtime.baseUrl, '/api/v1/dictionaries/administrative-divisions'); const province = provinces.body.data.items[0]!; const cities = await request<Response<{ items: Array<{ code: string; name: string }> }>>(runtime.baseUrl, `/api/v1/dictionaries/administrative-divisions?parentCode=${province.code}`); const city = cities.body.data.items[0]!;
    const valid = { standardJobCode: job.code, provinceCode: province.code, provinceName: province.name, cityCode: city.code, cityName: city.name, salaryMin: 4000.5, salaryMax: 6000 };
    for (const invalid of [{ ...valid, cityCode: province.code }, { ...valid, standardJobCode: 'UNKNOWN' }, { ...valid, salaryMin: 6000, salaryMax: 6000 }, { ...valid, salaryMin: 6000, salaryMax: 4000 }, { ...valid, salaryMin: 1.001 }, { ...valid, salaryMin: undefined }, { ...valid, standardJobCode: undefined }]) { const result = await request(runtime.baseUrl, '/api/v1/miniapp/job-expectations', { method: 'POST', headers: headers(tokenA), body: JSON.stringify(invalid) }); assert.equal(result.status, 400); }
    const created = await request<Response<{ items: Array<{ expectationId: string; standardJobCode: string; standardJobName: string; provinceCode: string; cityCode: string; salaryMin: number; salaryMax: number }> }>>(runtime.baseUrl, '/api/v1/miniapp/job-expectations', { method: 'POST', headers: headers(tokenA), body: JSON.stringify(valid) }); assert.equal(created.status, 201, JSON.stringify(created.body)); const item = created.body.data.items[0]!; assert.deepEqual({ standardJobCode: item.standardJobCode, provinceCode: item.provinceCode, cityCode: item.cityCode, salaryMin: item.salaryMin, salaryMax: item.salaryMax }, { standardJobCode: job.code, provinceCode: province.code, cityCode: city.code, salaryMin: 4000.5, salaryMax: 6000 });
    const updated = await request<Response<{ items: Array<{ salaryMin: number; salaryMax: number }> }>>(runtime.baseUrl, `/api/v1/miniapp/job-expectations/${item.expectationId}`, { method: 'PUT', headers: headers(tokenA), body: JSON.stringify({ ...valid, salaryMin: 4500, salaryMax: 6500 }) }); assert.equal(updated.status, 200); assert.equal(updated.body.data.items[0]!.salaryMin, 4500);
    const forbidden = await request(runtime.baseUrl, `/api/v1/miniapp/job-expectations/${item.expectationId}`, { method: 'PUT', headers: headers(tokenB), body: JSON.stringify(valid) }); assert.equal(forbidden.status, 403);
    const readback = await request<Response<{ items: Array<{ salaryMin: number; salaryMax: number }> }>>(runtime.baseUrl, '/api/v1/miniapp/job-expectations', { headers: headers(tokenA) }); assert.equal(readback.status, 200); assert.equal(readback.body.data.items[0]!.salaryMax, 6500);
  } finally { await runtime.prisma.miniappJobExpectation.deleteMany({ where: { userId: { in: [userA, userB] } } }); await runtime.prisma.authSession.deleteMany({ where: { userId: { in: [userA, userB] } } }); await runtime.prisma.authAccount.deleteMany({ where: { userId: { in: [userA, userB] } } }); await runtime.app.close(); }
}
void main().then(() => console.log('miniapp structured job expectation postgres http contract passed')).catch((error) => { console.error(error); process.exitCode = 1; });
