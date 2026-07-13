import '../../api/node_modules/reflect-metadata/Reflect.js';

import assert from 'node:assert/strict';
import { NestFactory } from '../../api/node_modules/@nestjs/core/index.js';

import { AppModule } from '../../api/src/app.module';

interface INestApplication {
  setGlobalPrefix(prefix: string): void;
  listen(port: number, host: string): Promise<void>;
  getUrl(): Promise<string>;
  close(): Promise<void>;
}

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiFailure {
  success?: false;
  error?: { code?: string; message?: string } | string;
  message?: string;
  statusCode?: number;
}

interface ResumeResponse {
  userId: string;
  completion: { score: number; missingItems: string[] };
}

interface PrecheckResponse {
  canApply: boolean;
  jobId: string;
  resumeId: string;
  resumeCompletion: { score: number; missingItems: string[] };
  blockReasons: string[];
  existingApplicationId?: string;
}

interface ApplicationCreateResponse {
  applicationId: string;
  leadId: string;
  status: string;
  leadStatus: string;
  company: { companyId: string; companyName: string };
  job: { jobId: string; title: string };
}

interface ApplicationRecord {
  applicationId: string;
  status: string;
  statusHistory: Array<{ toStatus: string }>;
}

interface InterviewRecord {
  interviewId: string;
  applicationId: string;
  status: string;
}

interface InterviewActionResponse {
  interview: InterviewRecord;
}

interface MessageRecord {
  type: string;
  title: string;
  relatedType: string;
  relatedId: string;
}

interface PageResponse<T> {
  items: T[];
  pagination: { totalItems: number };
}

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const JOB_ID = process.env.NUNYI_MP_APPLICATION_RUNTIME_JOB_ID?.trim() || 'job-demo-1';

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required for miniapp application runtime e2e');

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
  const body = await response.json() as T;

  return { status: response.status, body };
}

function assertSuccess<T>({ status, body }: { status: number; body: ApiSuccess<T> | ApiFailure }): T {
  assert.equal(status >= 200 && status < 300, true, `expected 2xx response, got ${status}: ${JSON.stringify(body)}`);
  assert.equal(body.success, true);

  return (body as ApiSuccess<T>).data;
}

function miniappHeaders(userId: string): HeadersInit {
  return {
    'content-type': 'application/json',
    'x-miniapp-session-user-id': userId,
  };
}

function enterpriseHeaders(companyId: string): HeadersInit {
  return {
    'content-type': 'application/json',
    'x-enterprise-session-company-id': companyId,
    'x-enterprise-session-account-id': 'enterprise-application-runtime-e2e',
  };
}

async function saveCompleteResume(baseUrl: string, userId: string, name: string): Promise<void> {
  const resume = assertSuccess<ResumeResponse>(
    await requestJson<ApiSuccess<ResumeResponse> | ApiFailure>(baseUrl, '/api/v1/miniapp/resume/current', {
      method: 'PUT',
      headers: miniappHeaders(userId),
      body: JSON.stringify({
        basicInfo: {
          name,
          mobile: '13900009999',
          gender: '女',
          birthMonth: '1993-09',
          highestEducation: '大专',
          workYears: '1-3年',
        },
        disabilityInfo: {
          disabilityType: '肢体残疾',
          disabilityLevel: '三级',
          disabilityAuthStatus: 'approved',
        },
        jobExpectations: [{
          expectationId: `expectation-${userId}`,
          title: '客服专员',
          cities: ['杭州市'],
          salaryExpectation: '5000-8000',
          industries: ['生活服务'],
        }],
        educationExperiences: [{
          school: '杭州职业技术学院',
          degree: '大专',
          major: '电子商务',
        }],
        workExperiences: [],
        skills: ['普通话', '电脑操作'],
        accessibilityTags: ['无障碍办公'],
      }),
    }),
  );
  assert.equal(resume.userId, userId);
  assert.deepEqual(resume.completion.missingItems, []);
}

async function precheck(baseUrl: string, userId: string): Promise<PrecheckResponse> {
  return assertSuccess<PrecheckResponse>(
    await requestJson<ApiSuccess<PrecheckResponse> | ApiFailure>(baseUrl, '/api/v1/miniapp/applications/precheck', {
      method: 'POST',
      headers: miniappHeaders(userId),
      body: JSON.stringify({ jobId: JOB_ID }),
    }),
  );
}

async function createApplication(baseUrl: string, userId: string): Promise<ApplicationCreateResponse> {
  return assertSuccess<ApplicationCreateResponse>(
    await requestJson<ApiSuccess<ApplicationCreateResponse> | ApiFailure>(baseUrl, '/api/v1/miniapp/applications', {
      method: 'POST',
      headers: miniappHeaders(userId),
      body: JSON.stringify({ jobId: JOB_ID }),
    }),
  );
}

async function getApplication(baseUrl: string, userId: string, applicationId: string): Promise<ApplicationRecord> {
  return assertSuccess<ApplicationRecord>(
    await requestJson<ApiSuccess<ApplicationRecord> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/applications/${encodeURIComponent(applicationId)}`,
      { headers: miniappHeaders(userId) },
    ),
  );
}

async function getMessages(baseUrl: string, userId: string): Promise<MessageRecord[]> {
  return assertSuccess<MessageRecord[]>(
    await requestJson<ApiSuccess<MessageRecord[]> | ApiFailure>(baseUrl, '/api/v1/miniapp/messages', {
      headers: miniappHeaders(userId),
    }),
  );
}

async function inviteInterview(
  baseUrl: string,
  created: ApplicationCreateResponse,
  interviewTime: string,
): Promise<InterviewRecord> {
  const result = assertSuccess<{ interview?: InterviewRecord }>(
    await requestJson<ApiSuccess<{ interview?: InterviewRecord }> | ApiFailure>(
      baseUrl,
      `/api/v1/enterprise/applications/${encodeURIComponent(created.applicationId)}/actions/invite-interview`,
      {
        method: 'POST',
        headers: enterpriseHeaders(created.company.companyId),
        body: JSON.stringify({
          interviewTime,
          interviewMethod: 'video',
          interviewAddress: '在线会议',
          contactName: '企业联系人',
          contactMobile: '13800008888',
          remark: 'runtime e2e interview invitation',
        }),
      },
    ),
  );
  assert.ok(result.interview, 'enterprise invite must return an interview');
  return result.interview;
}

async function listInterviews(baseUrl: string, userId: string): Promise<PageResponse<InterviewRecord>> {
  return assertSuccess<PageResponse<InterviewRecord>>(
    await requestJson<ApiSuccess<PageResponse<InterviewRecord>> | ApiFailure>(baseUrl, '/api/v1/miniapp/interviews?page=1&pageSize=20', {
      headers: miniappHeaders(userId),
    }),
  );
}

async function getInterview(baseUrl: string, userId: string, interviewId: string): Promise<InterviewRecord> {
  return assertSuccess<InterviewRecord>(
    await requestJson<ApiSuccess<InterviewRecord> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/interviews/${encodeURIComponent(interviewId)}`,
      { headers: miniappHeaders(userId) },
    ),
  );
}

async function submitInterviewAction(
  baseUrl: string,
  userId: string,
  interviewId: string,
  action: 'accept' | 'reject',
): Promise<InterviewActionResponse> {
  return assertSuccess<InterviewActionResponse>(
    await requestJson<ApiSuccess<InterviewActionResponse> | ApiFailure>(
      baseUrl,
      `/api/v1/miniapp/interviews/${encodeURIComponent(interviewId)}/actions/${action}`,
      {
        method: 'POST',
        headers: miniappHeaders(userId),
        body: JSON.stringify({ remark: `runtime e2e ${action}` }),
      },
    ),
  );
}

async function main(): Promise<void> {
  const { app, baseUrl } = await createApp();
  const unique = Date.now();
  const blockedUserId = `mp-d06-blocked-${unique}`;
  const primaryUserId = `mp-d06-primary-${unique}`;
  const cancelUserId = `mp-d06-cancel-${unique}`;
  const acceptUserId = `mp-d06-accept-${unique}`;
  const rejectUserId = `mp-d06-reject-${unique}`;

  try {
    const blocked = await precheck(baseUrl, blockedUserId);
    assert.equal(blocked.canApply, false);
    assert.ok(blocked.blockReasons.includes('resume_incomplete'));
    assert.equal(blocked.existingApplicationId, undefined);

    await saveCompleteResume(baseUrl, primaryUserId, `runtime-primary-${unique}`);
    const ready = await precheck(baseUrl, primaryUserId);
    assert.equal(ready.canApply, true);
    assert.deepEqual(ready.blockReasons, []);

    const created = await createApplication(baseUrl, primaryUserId);
    assert.equal(created.status, 'submitted');
    assert.equal(created.leadStatus, 'pending_assignment');
    assert.equal(created.job.jobId, JOB_ID);

    const records = assertSuccess<PageResponse<ApplicationRecord>>(
      await requestJson<ApiSuccess<PageResponse<ApplicationRecord>> | ApiFailure>(baseUrl, '/api/v1/miniapp/applications?page=1&pageSize=20', {
        headers: miniappHeaders(primaryUserId),
      }),
    );
    assert.ok(
      records.items.some((item) => item.applicationId === created.applicationId),
      'API miniapp application list did not read the Prisma-created application; candidate list/detail read path is still memory-backed',
    );

    const detail = await getApplication(baseUrl, primaryUserId, created.applicationId);
    assert.equal(detail.status, 'submitted');
    assert.ok(detail.statusHistory.some((item) => item.toStatus === 'submitted'));
    const createMessages = await getMessages(baseUrl, primaryUserId);
    assert.ok(createMessages.some((message) => message.relatedType === 'application' && message.relatedId === created.applicationId));

    await saveCompleteResume(baseUrl, cancelUserId, `runtime-cancel-${unique}`);
    const cancelled = await createApplication(baseUrl, cancelUserId);
    const cancelResult = assertSuccess<ApplicationRecord>(
      await requestJson<ApiSuccess<ApplicationRecord> | ApiFailure>(
        baseUrl,
        `/api/v1/enterprise/applications/${encodeURIComponent(cancelled.applicationId)}/actions/cancel`,
        {
          method: 'POST',
          headers: enterpriseHeaders(cancelled.company.companyId),
          body: JSON.stringify({ reason: 'runtime e2e cancellation' }),
        },
      ),
    );
    assert.equal(cancelResult.status, 'cancelled');
    const cancelledDetail = await getApplication(baseUrl, cancelUserId, cancelled.applicationId);
    assert.equal(cancelledDetail.status, 'cancelled');
    assert.ok(cancelledDetail.statusHistory.some((item) => item.toStatus === 'cancelled'));
    const cancelMessages = await getMessages(baseUrl, cancelUserId);
    assert.ok(cancelMessages.some((message) => message.relatedType === 'application' && message.relatedId === cancelled.applicationId));

    await saveCompleteResume(baseUrl, acceptUserId, `runtime-accept-${unique}`);
    const acceptedApplication = await createApplication(baseUrl, acceptUserId);
    const acceptedInvitation = await inviteInterview(baseUrl, acceptedApplication, '2030-01-02T10:00:00.000Z');
    assert.equal(acceptedInvitation.status, 'pending_confirmation');
    const acceptedList = await listInterviews(baseUrl, acceptUserId);
    assert.equal(acceptedList.items.find((item) => item.interviewId === acceptedInvitation.interviewId)?.status, 'pending_confirmation');
    assert.equal((await getInterview(baseUrl, acceptUserId, acceptedInvitation.interviewId)).status, 'pending_confirmation');
    const invitationMessages = await getMessages(baseUrl, acceptUserId);
    assert.ok(invitationMessages.some((message) => message.relatedType === 'application' && message.relatedId === acceptedApplication.applicationId));

    const acceptedAction = await submitInterviewAction(baseUrl, acceptUserId, acceptedInvitation.interviewId, 'accept');
    assert.equal(acceptedAction.interview.status, 'pending_interview');
    assert.equal((await getInterview(baseUrl, acceptUserId, acceptedInvitation.interviewId)).status, 'pending_interview');
    assert.ok((await getMessages(baseUrl, acceptUserId)).some((message) => message.relatedType === 'interview' && message.relatedId === acceptedInvitation.interviewId));

    await saveCompleteResume(baseUrl, rejectUserId, `runtime-reject-${unique}`);
    const rejectedApplication = await createApplication(baseUrl, rejectUserId);
    const rejectedInvitation = await inviteInterview(baseUrl, rejectedApplication, '2030-01-03T10:00:00.000Z');
    const rejectedAction = await submitInterviewAction(baseUrl, rejectUserId, rejectedInvitation.interviewId, 'reject');
    assert.equal(rejectedAction.interview.status, 'rejected');
    assert.equal((await getInterview(baseUrl, rejectUserId, rejectedInvitation.interviewId)).status, 'rejected');
    assert.ok((await getMessages(baseUrl, rejectUserId)).some((message) => message.relatedType === 'interview' && message.relatedId === rejectedInvitation.interviewId));
  } finally {
    await app.close();
  }
}

void main().then(() => {
  console.log('miniapp application runtime e2e passed');
}).catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
