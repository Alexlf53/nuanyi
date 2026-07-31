import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ResumeResponse = {
  success: true;
  data: {
    userId: string;
    personalAdvantage?: string;
    experienceSummary: {
      educationExperiences: Array<{ school: string; degree?: string; major?: string }>;
      workExperiences: Array<{ company: string; description?: string; performance?: string }>;
    };
  };
};

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function boot() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const userId = `resume-personal-advantage-${randomUUID()}`;
  const password = createPasswordHash('123456');
  let runtime = await boot();
  let accountId = '';
  try {
    const account = await runtime.prisma.authAccount.create({ data: {
      surface: 'miniapp', accountKey: `resume-personal-advantage-${randomUUID()}`,
      phone: `1${String(Date.now()).slice(-10)}`,
      passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', userId,
    } });
    accountId = account.id;
    const login = await request<{ token: string }>(runtime.baseUrl, '/api/v1/miniapp/auth/login/password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: '123456' }),
    });
    assert.equal(login.status, 201, JSON.stringify(login.body));
    const headers = { authorization: `Bearer ${login.body.token}`, 'content-type': 'application/json' };

    const initial = await request<ResumeResponse>(runtime.baseUrl, '/api/v1/miniapp/resume/current', { headers });
    assert.equal(initial.status, 200, JSON.stringify(initial.body));
    assert.equal(initial.body.data.personalAdvantage, undefined);

    const firstSave = await request<ResumeResponse>(runtime.baseUrl, '/api/v1/miniapp/resume/current', {
      method: 'PUT', headers,
      body: JSON.stringify({
        personalAdvantage: '沟通耐心，学习能力强',
        workExperiences: [{ company: '暖益服务社', title: '客服', description: '负责用户咨询与回访', performance: '服务满意度提升', startMonth: '2025-01', isCurrent: true }],
      }),
    });
    assert.equal(firstSave.status, 200, JSON.stringify(firstSave.body));
    assert.equal(firstSave.body.data.personalAdvantage, '沟通耐心，学习能力强');
    assert.equal(firstSave.body.data.experienceSummary.workExperiences[0]?.description, '负责用户咨询与回访');
    assert.equal(firstSave.body.data.experienceSummary.workExperiences[0]?.performance, '服务满意度提升');

    const highSchoolSave = await request<ResumeResponse>(runtime.baseUrl, '/api/v1/miniapp/resume/current', {
      method: 'PUT', headers,
      body: JSON.stringify({
        educationExperiences: [{ school: '杭州市第一中学', degree: '高中', startMonth: '2020-09', endMonth: '2023-06' }],
      }),
    });
    assert.equal(highSchoolSave.status, 200, JSON.stringify(highSchoolSave.body));
    assert.deepEqual(highSchoolSave.body.data.experienceSummary.educationExperiences, [
      { school: '杭州市第一中学', degree: '高中', startMonth: '2020-09', endMonth: '2023-06' },
    ]);

    const partialSave = await request<ResumeResponse>(runtime.baseUrl, '/api/v1/miniapp/resume/current', {
      method: 'PUT', headers,
      body: JSON.stringify({ workExperiences: [{ company: '暖益服务社', title: '客服', description: '工作经历描述保持独立', performance: '工作业绩保持独立', startMonth: '2025-01', isCurrent: true }] }),
    });
    assert.equal(partialSave.status, 200, JSON.stringify(partialSave.body));
    assert.equal(partialSave.body.data.personalAdvantage, '沟通耐心，学习能力强');
    assert.equal(partialSave.body.data.experienceSummary.workExperiences[0]?.description, '工作经历描述保持独立');
    assert.equal(partialSave.body.data.experienceSummary.workExperiences[0]?.performance, '工作业绩保持独立');

    await runtime.app.close();
    runtime = await boot();
    const afterRestart = await request<ResumeResponse>(runtime.baseUrl, '/api/v1/miniapp/resume/current', { headers });
    assert.equal(afterRestart.status, 200, JSON.stringify(afterRestart.body));
    assert.equal(afterRestart.body.data.personalAdvantage, '沟通耐心，学习能力强');
    assert.equal(afterRestart.body.data.experienceSummary.workExperiences[0]?.description, '工作经历描述保持独立');
    assert.deepEqual(afterRestart.body.data.experienceSummary.educationExperiences, [
      { school: '杭州市第一中学', degree: '高中', startMonth: '2020-09', endMonth: '2023-06' },
    ]);

    const clear = await request<ResumeResponse>(runtime.baseUrl, '/api/v1/miniapp/resume/current', {
      method: 'PUT', headers,
      body: JSON.stringify({ personalAdvantage: '' }),
    });
    assert.equal(clear.status, 200, JSON.stringify(clear.body));
    assert.equal(clear.body.data.personalAdvantage, '');

    await runtime.app.close();
    runtime = await boot();
    const emptyAfterRestart = await request<ResumeResponse>(runtime.baseUrl, '/api/v1/miniapp/resume/current', { headers });
    assert.equal(emptyAfterRestart.status, 200, JSON.stringify(emptyAfterRestart.body));
    assert.equal(emptyAfterRestart.body.data.personalAdvantage, '');
    assert.equal(emptyAfterRestart.body.data.experienceSummary.workExperiences[0]?.description, '工作经历描述保持独立');
  } finally {
    await runtime.prisma.candidateProfile.deleteMany({ where: { userId } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId } });
    if (accountId) await runtime.prisma.authAccount.delete({ where: { id: accountId } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('miniapp resume personal advantage PostgreSQL HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
