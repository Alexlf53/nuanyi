import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import '../../api/node_modules/reflect-metadata/Reflect.js';
import { NestFactory } from '../../api/node_modules/@nestjs/core/index.js';
import { AppModule } from '../../api/src/app.module';
import type { JobCatalogTreeDto } from '@nuanyi/shared-kernel';

interface ApiSuccess<T> { success: true; data: T; }
interface ApiFailure { success?: false; error?: { code?: string; message?: string } | string; message?: string; }
interface PageResponse<T> { items: T[]; pagination: { page: number; pageSize: number; totalItems: number; totalPages: number; hasMore?: boolean }; }
interface SeedOutput { NUNYI_D06_CANDIDATE_PHONE: string; NUNYI_D06_ENTERPRISE_PHONE: string; NUNYI_D06_PASSWORD: string; NUNYI_D06_ENTERPRISE_COMPANY_ID: string; NUNYI_D06_JOB_ID: string; }
interface Session { token: string; userId?: string; }
interface ResumeResponse { userId: string; completion: { missingItems: string[] }; }
interface PrecheckResponse { canApply: boolean; jobId: string; blockReasons: string[]; existingApplicationId?: string; }
interface ApplicationCreateResponse { applicationId: string; status: string; company: { companyId: string }; job: { jobId: string }; }
interface PublicJobResponse { jobId: string; }
interface ApplicationRecord { applicationId: string; status: string; statusHistory: Array<{ toStatus: string }>; }
interface InterviewRecord { interviewId: string; applicationId: string; status: string; }
interface MessageRecord { relatedType: string; relatedId: string; }

interface INestApplication { setGlobalPrefix(prefix: string): void; listen(port: number, host: string): Promise<void>; getUrl(): Promise<string>; close(): Promise<void>; }

const repositoryRoot = fileURLToPath(new URL('../../../', import.meta.url));
const runId = `${Date.now()}`;
let scenarioIndex = 0;

function seedScenario(label: string): SeedOutput {
  scenarioIndex += 1;
  const suffix = String((Number(runId.slice(-4)) + scenarioIndex) % 10000).padStart(4, '0');
  const output = execFileSync('pnpm', ['--filter', '@nuanyi/api', 'seed:d06-runtime-auth'], {
    cwd: repositoryRoot,
    env: {
      ...process.env,
      NUNYI_D06_CANDIDATE_USER_ID: `d06-e2e-${runId}-${label}`,
      NUNYI_D06_CANDIDATE_PHONE: `1390000${suffix}`,
    },
    encoding: 'utf8',
  });
  const seed = JSON.parse(output.trim().split('\n').at(-1)!) as SeedOutput;
  assert.ok(seed.NUNYI_D06_JOB_ID, 'D06 seed must return a published job id');
  return seed;
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for D06 runtime E2E');
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION = '0';
  process.env.NUNYI_API_PERSISTENCE_MODE = 'prisma';
  process.env.NUNYI_API_AUDIT_LOG_WRITER = 'memory';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function assertSuccess<T>({ status, body }: { status: number; body: ApiSuccess<T> | ApiFailure }): T {
  assert.ok(status >= 200 && status < 300, `expected 2xx, got ${status}: ${JSON.stringify(body)}`);
  assert.equal(body.success, true, `expected API success envelope: ${JSON.stringify(body)}`);
  return (body as ApiSuccess<T>).data;
}

function bearer(token: string): HeadersInit {
  return { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
}

function assertAuthSession(body: ApiSuccess<Session> | Session | ApiFailure, status: number): Session {
  assert.ok(status >= 200 && status < 300, `formal login failed: ${status} ${JSON.stringify(body)}`);
  const session = typeof body === 'object' && body !== null && 'success' in body
    ? (body as ApiSuccess<Session>).data
    : body as Session;
  assert.ok(session?.token, `formal login must return Bearer session: ${JSON.stringify(body)}`);
  return session;
}

async function login(baseUrl: string, phone: string, password: string): Promise<Session> {
  const response = await requestJson<ApiSuccess<Session> | Session | ApiFailure>(baseUrl, '/api/v1/miniapp/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, password }),
  });
  const session = assertAuthSession(response.body, response.status);
  assert.ok(session.userId, 'miniapp formal login must return candidate userId');
  return session;
}

async function loginEnterprise(baseUrl: string, phone: string, password: string): Promise<Session> {
  const response = await requestJson<ApiSuccess<Session> | Session | ApiFailure>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password }),
  });
  return assertAuthSession(response.body, response.status);
}

async function saveCompleteResume(baseUrl: string, session: Session, phone: string, name: string): Promise<void> {
  const resume = assertSuccess<ResumeResponse>(await requestJson<ApiSuccess<ResumeResponse> | ApiFailure>(baseUrl, '/api/v1/miniapp/resume/current', {
    method: 'PUT', headers: bearer(session.token), body: JSON.stringify({
      basicInfo: { name, mobile: phone, gender: '女', birthMonth: '1993-09', highestEducation: '大专', workYears: '1-3年' },
      disabilityInfo: { disabilityType: '肢体残疾', disabilityLevel: '三级', disabilityAuthStatus: 'approved' },
      educationExperiences: [{ school: '杭州职业技术学院', degree: '大专', major: '电子商务', startMonth: '2020-09', endMonth: '2023-06' }],
      workExperiences: [], skills: ['普通话', '电脑操作'], accessibilityTags: ['无障碍办公'],
    }),
  }));
  assert.equal(resume.userId, session.userId);
  assert.deepEqual(resume.completion.missingItems, []);
  const catalog = assertSuccess<JobCatalogTreeDto>(await requestJson<ApiSuccess<JobCatalogTreeDto> | ApiFailure>(baseUrl, '/api/v1/miniapp/job-catalog/tree', {
    headers: bearer(session.token),
  }));
  const jobCatalogLeafId = catalog.categories[0].categories[0].leaves[0].id;
  assertSuccess(await requestJson<ApiSuccess<unknown> | ApiFailure>(baseUrl, '/api/v1/miniapp/job-expectations', {
    method: 'POST',
    headers: bearer(session.token),
    body: JSON.stringify({
      jobCatalogLeafId,
      provinceCode: '33',
      provinceName: '浙江省',
      cityCode: '3301',
      cityName: '杭州市',
      salaryMin: 5000,
      salaryMax: 8000,
      industries: ['生活服务'],
    }),
  }));
}

async function precheck(baseUrl: string, session: Session, jobId: string): Promise<PrecheckResponse> {
  return assertSuccess<PrecheckResponse>(await requestJson<ApiSuccess<PrecheckResponse> | ApiFailure>(baseUrl, '/api/v1/miniapp/applications/precheck', {
    method: 'POST', headers: bearer(session.token), body: JSON.stringify({ jobId }),
  }));
}

async function publicJob(baseUrl: string, session: Session, jobId: string): Promise<PublicJobResponse> {
  return assertSuccess<PublicJobResponse>(await requestJson<ApiSuccess<PublicJobResponse> | ApiFailure>(baseUrl, `/api/v1/miniapp/jobs/${encodeURIComponent(jobId)}`, { headers: bearer(session.token) }));
}

async function createApplication(baseUrl: string, session: Session, jobId: string): Promise<ApplicationCreateResponse> {
  return assertSuccess<ApplicationCreateResponse>(await requestJson<ApiSuccess<ApplicationCreateResponse> | ApiFailure>(baseUrl, '/api/v1/miniapp/applications', {
    method: 'POST', headers: bearer(session.token), body: JSON.stringify({ jobId }),
  }));
}

async function applicationList(baseUrl: string, session: Session): Promise<PageResponse<ApplicationRecord>> {
  return assertSuccess<PageResponse<ApplicationRecord>>(await requestJson<ApiSuccess<PageResponse<ApplicationRecord>> | ApiFailure>(baseUrl, '/api/v1/miniapp/applications?page=1&pageSize=20', { headers: bearer(session.token) }));
}

async function applicationDetail(baseUrl: string, session: Session, applicationId: string): Promise<ApplicationRecord> {
  return assertSuccess<ApplicationRecord>(await requestJson<ApiSuccess<ApplicationRecord> | ApiFailure>(baseUrl, `/api/v1/miniapp/applications/${encodeURIComponent(applicationId)}`, { headers: bearer(session.token) }));
}

async function messages(baseUrl: string, session: Session): Promise<PageResponse<MessageRecord>> {
  return assertSuccess<PageResponse<MessageRecord>>(await requestJson<ApiSuccess<PageResponse<MessageRecord>> | ApiFailure>(baseUrl, '/api/v1/miniapp/messages?page=1&pageSize=20', { headers: bearer(session.token) }));
}

async function cancelByEnterprise(baseUrl: string, enterprise: Session, applicationId: string): Promise<ApplicationRecord> {
  return assertSuccess<ApplicationRecord>(await requestJson<ApiSuccess<ApplicationRecord> | ApiFailure>(baseUrl, `/api/v1/enterprise/applications/${encodeURIComponent(applicationId)}/actions/cancel`, {
    method: 'POST', headers: bearer(enterprise.token), body: JSON.stringify({ reason: 'D06 runtime E2E cancellation' }),
  }));
}

async function inviteInterview(baseUrl: string, enterprise: Session, applicationId: string): Promise<InterviewRecord> {
  const result = assertSuccess<{ interview?: InterviewRecord }>(await requestJson<ApiSuccess<{ interview?: InterviewRecord }> | ApiFailure>(baseUrl, `/api/v1/enterprise/applications/${encodeURIComponent(applicationId)}/actions/invite-interview`, {
    method: 'POST', headers: bearer(enterprise.token), body: JSON.stringify({ interviewTime: '2030-01-02T10:00:00.000Z', interviewMethod: 'video', interviewAddress: '在线会议', contactName: '企业联系人', contactMobile: '13800008888', remark: 'D06 runtime E2E interview invitation' }),
  }));
  assert.ok(result.interview);
  return result.interview;
}

async function interviewList(baseUrl: string, session: Session): Promise<PageResponse<InterviewRecord>> {
  return assertSuccess<PageResponse<InterviewRecord>>(await requestJson<ApiSuccess<PageResponse<InterviewRecord>> | ApiFailure>(baseUrl, '/api/v1/miniapp/interviews?page=1&pageSize=20', { headers: bearer(session.token) }));
}

async function interviewDetail(baseUrl: string, session: Session, interviewId: string): Promise<InterviewRecord> {
  return assertSuccess<InterviewRecord>(await requestJson<ApiSuccess<InterviewRecord> | ApiFailure>(baseUrl, `/api/v1/miniapp/interviews/${encodeURIComponent(interviewId)}`, { headers: bearer(session.token) }));
}

async function interviewAction(baseUrl: string, session: Session, interviewId: string, action: 'accept' | 'reject'): Promise<{ interview: InterviewRecord }> {
  return assertSuccess<{ interview: InterviewRecord }>(await requestJson<ApiSuccess<{ interview: InterviewRecord }> | ApiFailure>(baseUrl, `/api/v1/miniapp/interviews/${encodeURIComponent(interviewId)}/actions/${action}`, {
    method: 'POST', headers: bearer(session.token), body: JSON.stringify({ remark: `D06 runtime E2E ${action}` }),
  }));
}

async function scenario(baseUrl: string, enterprise: Session, label: string, index: number, action?: 'accept' | 'reject') {
  const seed = seedScenario(label);
  const candidate = await login(baseUrl, seed.NUNYI_D06_CANDIDATE_PHONE, seed.NUNYI_D06_PASSWORD);
  assert.equal((await publicJob(baseUrl, candidate, seed.NUNYI_D06_JOB_ID)).jobId, seed.NUNYI_D06_JOB_ID);
  await saveCompleteResume(baseUrl, candidate, seed.NUNYI_D06_CANDIDATE_PHONE, `D06 ${label} ${runId}`);
  const ready = await precheck(baseUrl, candidate, seed.NUNYI_D06_JOB_ID);
  assert.equal(ready.canApply, true, `precheck did not pass for ${label}: ${JSON.stringify(ready)}`);
  assert.deepEqual(ready.blockReasons, []);
  const created = await createApplication(baseUrl, candidate, seed.NUNYI_D06_JOB_ID);
  assert.equal(created.status, 'submitted');
  const records = await applicationList(baseUrl, candidate);
  assert.ok(records.items.some((item) => item.applicationId === created.applicationId));
  const detail = await applicationDetail(baseUrl, candidate, created.applicationId);
  assert.equal(detail.status, 'submitted');
  assert.ok(detail.statusHistory.some((item) => item.toStatus === 'submitted'));
  assert.ok((await messages(baseUrl, candidate)).items.some((item) => item.relatedType === 'application' && item.relatedId === created.applicationId));

  if (action) {
    const invitation = await inviteInterview(baseUrl, enterprise, created.applicationId);
    assert.equal((await interviewList(baseUrl, candidate)).items.some((item) => item.interviewId === invitation.interviewId), true);
    assert.equal((await interviewDetail(baseUrl, candidate, invitation.interviewId)).status, 'pending_confirmation');
    const result = await interviewAction(baseUrl, candidate, invitation.interviewId, action);
    assert.equal(result.interview.status, action === 'accept' ? 'accepted' : 'rejected');
    assert.equal((await interviewDetail(baseUrl, candidate, invitation.interviewId)).status, result.interview.status);
    assert.ok((await messages(baseUrl, candidate)).items.some((item) => item.relatedType === 'interview' && item.relatedId === invitation.interviewId));
  }

  if (index === 1) {
    const cancelled = await cancelByEnterprise(baseUrl, enterprise, created.applicationId);
    assert.equal(cancelled.status, 'cancelled');
    assert.equal((await applicationDetail(baseUrl, candidate, created.applicationId)).status, 'cancelled');
  }
}

async function main() {
  const initialSeed = seedScenario('precheck');
  const { app, baseUrl } = await createApp();
  try {
    const precheckCandidate = await login(baseUrl, initialSeed.NUNYI_D06_CANDIDATE_PHONE, initialSeed.NUNYI_D06_PASSWORD);
    const readyPrecheck = await precheck(baseUrl, precheckCandidate, initialSeed.NUNYI_D06_JOB_ID);
    assert.equal(readyPrecheck.canApply, true);
    assert.deepEqual(readyPrecheck.blockReasons, []);
    const enterprise = await loginEnterprise(baseUrl, initialSeed.NUNYI_D06_ENTERPRISE_PHONE, initialSeed.NUNYI_D06_PASSWORD);
    await scenario(baseUrl, enterprise, 'cancel', 1);
    await scenario(baseUrl, enterprise, 'accept', 2, 'accept');
    await scenario(baseUrl, enterprise, 'reject', 3, 'reject');
  } finally {
    await app.close();
  }
}

void main().then(() => console.log('miniapp application runtime e2e passed')).catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
