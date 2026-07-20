import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const suffix = randomUUID();
const userId = `date-filter-user-${suffix}`;
const otherUserId = `date-filter-other-${suffix}`;

async function app() {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  const instance = await NestFactory.create(AppModule, { logger: false });
  instance.setGlobalPrefix('api/v1');
  await instance.listen(0, '127.0.0.1');
  return { instance, baseUrl: await instance.getUrl(), prisma: instance.get(PrismaService) };
}

async function request(baseUrl: string, path: string, user = userId) {
  const response = await fetch(`${baseUrl}${path}`, { headers: { 'x-miniapp-session-user-id': user } });
  return { status: response.status, body: await response.json() as { data?: { items?: unknown[]; pagination?: { totalItems: number } }; error?: { code?: string } } };
}

async function seed(prisma: PrismaService) {
  const job = await prisma.job.create({ data: { id: `date-filter-job-${suffix}`, jobGroupId: `date-filter-group-${suffix}`, companyId: 'company-demo-1', companyName: '日期测试公司', title: '日期测试职位', salaryMode: 'monthly', headcount: 1, experienceRequirement: '不限', educationRequirement: '不限', description: 'test', province: '浙江省', city: '杭州市', address: 'test', latitude: 30, longitude: 120, status: 'published', latestUpdatedAt: new Date() } });
  for (const [index, date, owner] of [['1', '2026-07-01T10:00:00.000Z', userId], ['2', '2026-07-02T10:00:00.000Z', userId], ['3', '2026-07-02T10:00:00.000Z', otherUserId]] as const) {
    const application = await prisma.application.create({ data: { id: `date-filter-app-${index}-${suffix}`, userId: owner, companyId: job.companyId, companyName: job.companyName, jobId: job.id, jobGroupId: `${job.jobGroupId}-${index}`, jobTitle: job.title, resumeSnapshotId: `resume-${index}`, resumeSnapshot: { resumeId: `resume-${index}`, userId: owner, basicInfo: {}, disabilityInfo: {}, jobExpectations: [], experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] }, accessibilityTags: [], attachments: [], completenessScore: 0, missingRequiredFields: [], updatedAt: date }, status: 'submitted', statusSource: 'system', submittedAt: new Date(date) } });
    await prisma.interview.create({ data: { id: `date-filter-interview-${index}-${suffix}`, applicationId: application.id, roundIndex: 1, status: 'invited', interviewTime: new Date(date) } });
  }
  return job.id;
}

async function main() {
  const first = await app();
  let jobId = '';
  try {
    jobId = await seed(first.prisma);
    for (const path of ['/api/v1/miniapp/applications?startDate=2026-07-02&endDate=2026-07-02&page=1&pageSize=1', '/api/v1/miniapp/interviews?startDate=2026-07-02&endDate=2026-07-02&page=1&pageSize=1']) {
      const result = await request(first.baseUrl, path);
      assert.equal(result.status, 200, JSON.stringify(result.body));
      assert.equal(result.body.data?.items?.length, 1);
      assert.equal(result.body.data?.pagination?.totalItems, 1);
    }
    for (const query of ['startDate=bad', 'startDate=2026-07-03&endDate=2026-07-02']) {
      const result = await request(first.baseUrl, `/api/v1/miniapp/applications?${query}`);
      assert.equal(result.status, 400);
      assert.equal(result.body.error?.code, 'MINIAPP_RECORD_DATE_RANGE_INVALID');
    }
  } finally { await first.instance.close(); }
  const restarted = await app();
  try {
    for (const path of ['/api/v1/miniapp/applications?startDate=2026-07-02&endDate=2026-07-02&page=1&pageSize=20', '/api/v1/miniapp/interviews?startDate=2026-07-02&endDate=2026-07-02&page=1&pageSize=20']) {
      const result = await request(restarted.baseUrl, path);
      assert.equal(result.status, 200, JSON.stringify(result.body));
      assert.equal(result.body.data?.pagination?.totalItems, 1);
    }
  } finally {
    await restarted.prisma.interview.deleteMany({ where: { id: { contains: suffix } } });
    await restarted.prisma.application.deleteMany({ where: { id: { contains: suffix } } });
    if (jobId) await restarted.prisma.job.delete({ where: { id: jobId } });
    await restarted.instance.close(); delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}
void main().then(() => console.log('miniapp record date filter prisma contract passed'));
