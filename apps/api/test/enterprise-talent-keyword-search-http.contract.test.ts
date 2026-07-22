import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

async function request<T>(baseUrl: string, path: string, init?: RequestInit) { const response = await fetch(`${baseUrl}${path}`, init); return { status: response.status, body: await response.json() as T }; }
async function boot() { const app = await NestFactory.create(AppModule); app.setGlobalPrefix('api/v1'); await app.listen(0, '127.0.0.1'); return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) }; }
async function token(prisma: PrismaService, baseUrl: string, companyId: string, role = true) {
  const password = createPasswordHash('123456'); const account = await prisma.authAccount.create({ data: { surface: 'enterprise', accountKey: `talent-${randomUUID()}`, phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId } });
  if (role) { const preset = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: 'enterprise_admin' } }); await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: preset.id } }); }
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: '123456' }) }); assert.equal(login.status, 201); return { id: account.id, token: login.body.token };
}
async function main() {
  assert.ok(process.env.DATABASE_URL); process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real'; process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1'; const suffix = randomUUID(); const runtime = await boot(); const accounts: string[] = []; const users = [`talent-${suffix}-a`, `talent-${suffix}-b`, `talent-${suffix}-c`];
  try {
    const admin = await token(runtime.prisma, runtime.baseUrl, `company-${suffix}`); const denied = await token(runtime.prisma, runtime.baseUrl, `company-${suffix}`, false); accounts.push(admin.id, denied.id);
    await runtime.prisma.candidateProfile.createMany({ data: [
      { userId: users[0], resume: { basicInfo: { name: '张三', workYears: '3-5年', highestEducation: '本科' }, disabilityInfo: { disabilityType: '肢体', disabilityLevel: '二级' }, experienceSummary: { skills: ['TypeScript', 'SQL'], educationExperiences: [{ school: '浙大', major: '计算机' }], workExperiences: [{ company: '暖益科技' }] }, jobExpectations: [{ salaryExpectation: '8000-12000' }] } as never },
      { userId: users[1], resume: { basicInfo: { name: '李四', workYears: '1-3年', highestEducation: '大专' }, disabilityInfo: { disabilityType: '视力', disabilityLevel: '三级' }, experienceSummary: { skills: ['Java'], educationExperiences: [{ school: '杭电', major: '软件' }], workExperiences: [{ company: '其他公司' }] }, jobExpectations: [{ salaryExpectation: '5000-7000' }] } as never },
      { userId: users[2], resume: { basicInfo: { name: '王五', workYears: '3-5年', highestEducation: '本科' }, disabilityInfo: {}, experienceSummary: { skills: ['TypeScript'], educationExperiences: [{ school: '浙大', major: '计算机' }], workExperiences: [{ company: '暖益科技' }] }, jobExpectations: [{ salaryExpectation: '10000-15000' }] } as never },
    ] });
    const path = '/api/v1/enterprise/talent-search/keyword?workYears=3-5%E5%B9%B4&education=%E6%9C%AC%E7%A7%91&skills=TypeScript&skills=Java&salaryMin=9000&salaryMax=11000&page=1&pageSize=1';
    assert.equal((await request<unknown>(runtime.baseUrl, path)).status, 401); assert.equal((await request<unknown>(runtime.baseUrl, path, { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);
    const first = await request<{ data: { items: Array<{ candidateId: string }>; pagination: { totalItems: number }; } }>(runtime.baseUrl, path, { headers: { authorization: `Bearer ${admin.token}` } }); assert.equal(first.status, 200, JSON.stringify(first.body)); assert.equal(first.body.data.pagination.totalItems, 2); assert.equal(first.body.data.items[0].candidateId, users[0]);
    const second = await request<{ data: { items: Array<{ candidateId: string }> } }>(runtime.baseUrl, path.replace('page=1', 'page=2'), { headers: { authorization: `Bearer ${admin.token}` } }); assert.equal(second.status, 200); assert.equal(second.body.data.items[0].candidateId, users[2]);
  } finally { await runtime.prisma.candidateProfile.deleteMany({ where: { userId: { in: users } } }); await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accounts } } }); await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts } } }); await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accounts } } }); await runtime.app.close(); }
}
void main().then(() => console.log('enterprise talent keyword search HTTP contract passed')).catch((error) => { console.error(error); process.exitCode = 1; });
