import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { ApplicationStatus, DeliveryLeadStatus, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../src/modules/foundation/audit-log/audit-log-writer';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiFailure = {
  success?: false;
  error?: {
    code?: string;
    message?: string;
  };
  message?: string;
  statusCode?: number;
};

type LeadDetail = {
  leadId: string;
  applicationId: string;
  applicationStatus: string;
  leadStatus: string;
  followRecords: Array<{
    note?: string;
  }>;
  latestInterview?: {
    interviewId: string;
    interviewTime?: string;
    interviewMethod?: string;
    interviewAddress?: string;
    contactName?: string;
    contactMobile?: string;
  };
};

type ApplicationCreateResult = {
  applicationId: string;
  leadId: string;
};

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const JOB_ID = process.env.NUNYI_API_APPLICATION_LEAD_RUNTIME_JOB_ID?.trim() || 'job-demo-1';

async function createApp(mode: 'real') {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION = '0';
  process.env.NUNYI_API_PERSISTENCE_MODE = 'prisma';
  process.env.NUNYI_API_AUDIT_LOG_WRITER = 'memory';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function assertSuccess<T>(response: { status: number; body: ApiSuccess<T> | ApiFailure }) {
  assert.equal(response.status >= 200 && response.status < 300, true, JSON.stringify(response.body));
  assert.equal(response.body.success, true);
  return (response.body as ApiSuccess<T>).data;
}

async function createAdminToken(
  prisma: PrismaService,
  baseUrl: string,
  roleId: PlatformRoleCode.PlatformAdmin | PlatformRoleCode.Auditor,
) {
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'platform', code: roleId } });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `admin-unified-followup-${roleId}-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 1000)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
    },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await requestJson<{ token: string }>(baseUrl, '/api/v1/admin/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ credential: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function createApplicationFixture(
  prisma: PrismaService,
  input: { userId: string; candidateName: string; candidateMobileMasked: string },
): Promise<ApplicationCreateResult> {
  const job = await prisma.job.findUniqueOrThrow({ where: { id: JOB_ID } });
  const submittedAt = new Date();
  const applicationId = `application-unified-followup-${randomUUID()}`;
  const leadId = `lead-unified-followup-${randomUUID()}`;

  await prisma.application.create({
    data: {
      id: applicationId,
      userId: input.userId,
      companyId: job.companyId,
      companyName: job.companyName,
      jobId: job.id,
      jobGroupId: `${job.jobGroupId}-${randomUUID()}`,
      jobTitle: job.title,
      resumeSnapshotId: `resume-snapshot-${randomUUID()}`,
      resumeSnapshot: {
        resumeId: `resume-${randomUUID()}`,
        userId: input.userId,
        basicInfo: {
          name: input.candidateName,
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
        jobExpectations: [],
        experienceSummary: {
          educationExperiences: [],
          workExperiences: [],
          skills: ['普通话'],
        },
        accessibilityTags: ['无障碍办公'],
        attachments: [],
        completenessScore: 100,
        missingRequiredFields: [],
        updatedAt: submittedAt.toISOString(),
      },
      status: ApplicationStatus.Submitted,
      statusSource: 'user',
      submittedAt,
      statusHistory: {
        create: {
          fromStatus: null,
          toStatus: ApplicationStatus.Submitted,
          sourceType: 'user',
          remark: '候选人投递',
          createdAt: submittedAt,
        },
      },
      lead: {
        create: {
          id: leadId,
          source: 'application',
          userId: input.userId,
          candidateName: input.candidateName,
          candidateMobileMasked: input.candidateMobileMasked,
          companyId: job.companyId,
          companyName: job.companyName,
          jobId: job.id,
          jobTitle: job.title,
          applicationStatus: ApplicationStatus.Submitted,
          leadStatus: DeliveryLeadStatus.PendingFollow,
          statusStartedAt: submittedAt,
          assignedTo: 'service-staff-1',
          assignedStaffId: 'service-staff-1',
          priority: 'normal',
          latestRemark: '已分配，待跟进',
        },
      },
    },
  });

  return { applicationId, leadId };
}

function unifiedPath(applicationId: string) {
  return `/api/v1/admin/application-leads/applications/${applicationId}/follow-up`;
}

async function getLeadDetail(baseUrl: string, leadId: string, token: string) {
  return assertSuccess<LeadDetail>(
    await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(baseUrl, `/api/v1/admin/application-leads/${leadId}`, {
      headers: { authorization: `Bearer ${token}` },
    }),
  );
}

async function getUnifiedFollowupAuditCount(
  app: { get(token: symbol): AuditLogWriterPort },
  leadId: string,
) {
  const writer = app.get(AUDIT_LOG_WRITER);
  const envelopes = await writer.listEnvelopes();

  return envelopes.filter(
    (item) =>
      item.category === 'leadWriteActions'
      && item.module === 'admin.application-leads'
      && item.targetObject === leadId
      && item.outcome === 'accepted',
  ).length;
}

async function main() {
  const suffix = Date.now();
  const statusOnlyUserId = `user-unified-followup-status-${suffix}`;
  const contentUserId = `user-unified-followup-content-${suffix}`;
  let statusOnlyFixture: ApplicationCreateResult | null = null;
  let contentFixture: ApplicationCreateResult | null = null;
  let createdAdmin: { accountId: string; token: string } | null = null;
  let deniedAdmin: { accountId: string; token: string } | null = null;
  const realRuntime = await createApp('real');

  try {
    statusOnlyFixture = await createApplicationFixture(realRuntime.prisma, {
      userId: statusOnlyUserId,
      candidateName: `统一状态候选人${suffix}`,
      candidateMobileMasked: '138****0001',
    });
    contentFixture = await createApplicationFixture(realRuntime.prisma, {
      userId: contentUserId,
      candidateName: `统一跟进候选人${suffix}`,
      candidateMobileMasked: '138****0002',
    });
    createdAdmin = await createAdminToken(realRuntime.prisma, realRuntime.baseUrl, PlatformRoleCode.PlatformAdmin);
    deniedAdmin = await createAdminToken(realRuntime.prisma, realRuntime.baseUrl, PlatformRoleCode.Auditor);
    const unifiedHeaders = {
      authorization: `Bearer ${createdAdmin.token}`,
      'content-type': 'application/json',
    };
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 0);

    const unauthorized = await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
      realRuntime.baseUrl,
      unifiedPath(contentFixture.applicationId),
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ contactTarget: 'candidate', note: '未登录不能调用' }),
      },
    );
    assert.equal(unauthorized.status, 401);
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 0);

    const forbidden = await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
      realRuntime.baseUrl,
      unifiedPath(contentFixture.applicationId),
      {
        method: 'POST',
        headers: {
          authorization: `Bearer ${deniedAdmin!.token}`,
          'content-type': 'application/json',
          'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
        },
        body: JSON.stringify({ contactTarget: 'candidate', note: '低权限不能统一跟进' }),
      },
    );
    assert.equal(forbidden.status, 403);
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 0);

    const missingContactTarget = await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
      realRuntime.baseUrl,
      unifiedPath(contentFixture.applicationId),
      {
        method: 'POST',
        headers: unifiedHeaders,
        body: JSON.stringify({
          applicationStatus: ApplicationStatus.Viewed,
        }),
      },
    );
    assert.equal(missingContactTarget.status, 400);

    const invalidContactTarget = await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
      realRuntime.baseUrl,
      unifiedPath(contentFixture.applicationId),
      {
        method: 'POST',
        headers: unifiedHeaders,
        body: JSON.stringify({
          contactTarget: 'jobseeker',
          applicationStatus: ApplicationStatus.Viewed,
        }),
      },
    );
    assert.equal(invalidContactTarget.status, 400);
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 0);

    const contentOnly = assertSuccess<LeadDetail>(
      await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
        realRuntime.baseUrl,
        unifiedPath(contentFixture.applicationId),
        {
          method: 'POST',
          headers: unifiedHeaders,
          body: JSON.stringify({
            contactTarget: 'candidate',
            note: '统一入口记录电话跟进',
          }),
        },
      ),
    );
    assert.equal(contentOnly.applicationStatus, ApplicationStatus.Submitted);
    assert.equal(contentOnly.followRecords.at(-1)?.note, '统一入口记录电话跟进');
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 1);

    const statusOnly = assertSuccess<LeadDetail>(
      await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
        realRuntime.baseUrl,
        unifiedPath(statusOnlyFixture.applicationId),
        {
          method: 'POST',
          headers: unifiedHeaders,
          body: JSON.stringify({
            contactTarget: 'enterprise',
            applicationStatus: ApplicationStatus.Viewed,
          }),
        },
      ),
    );
    assert.equal(statusOnly.applicationStatus, ApplicationStatus.Viewed);
    assert.equal(statusOnly.followRecords.length, 0);
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, statusOnlyFixture.leadId), 1);

    const suitable = assertSuccess<LeadDetail>(
      await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
        realRuntime.baseUrl,
        unifiedPath(contentFixture.applicationId),
        {
          method: 'POST',
          headers: unifiedHeaders,
          body: JSON.stringify({
            contactTarget: 'enterprise',
            applicationStatus: ApplicationStatus.SuitablePendingInvite,
          }),
        },
      ),
    );
    assert.equal(suitable.applicationStatus, ApplicationStatus.SuitablePendingInvite);
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 2);

    const invited = assertSuccess<LeadDetail>(
      await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
        realRuntime.baseUrl,
        unifiedPath(contentFixture.applicationId),
        {
          method: 'POST',
          headers: unifiedHeaders,
          body: JSON.stringify({
            contactTarget: 'enterprise',
            applicationStatus: ApplicationStatus.InterviewInvited,
            note: '统一入口代录面试邀约',
            interviewInfo: {
              interviewTime: '2026-07-24T10:00:00.000Z',
              interviewMethod: 'online',
              interviewAddress: 'https://meeting.example.com/unified-http',
            },
          }),
        },
      ),
    );
    assert.equal(invited.applicationStatus, ApplicationStatus.InterviewInvited);
    assert.ok(invited.latestInterview?.interviewId);
    assert.equal(invited.latestInterview?.interviewTime, '2026-07-24T10:00:00.000Z');
    const invitedInterviewId = invited.latestInterview!.interviewId;
    const invitedHistoryCount = await realRuntime.prisma.applicationStatusHistory.count({
      where: {
        applicationId: contentFixture.applicationId,
        toStatus: ApplicationStatus.InterviewInvited,
      },
    });
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 3);

    const reinvited = assertSuccess<LeadDetail>(
      await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
        realRuntime.baseUrl,
        unifiedPath(contentFixture.applicationId),
        {
          method: 'POST',
          headers: unifiedHeaders,
          body: JSON.stringify({
            contactTarget: 'enterprise',
            applicationStatus: ApplicationStatus.InterviewInvited,
            interviewInfo: {
              interviewTime: '2026-07-25T15:30:00.000Z',
              interviewMethod: 'onsite',
              interviewAddress: '杭州市西湖区学院路 1 号',
              contactName: '新 HR',
              contactMobile: '13900003333',
            },
          }),
        },
      ),
    );
    assert.equal(reinvited.applicationStatus, ApplicationStatus.InterviewInvited);
    assert.equal(reinvited.latestInterview?.interviewId, invitedInterviewId);
    assert.equal(reinvited.latestInterview?.interviewTime, '2026-07-25T15:30:00.000Z');
    assert.equal(reinvited.latestInterview?.interviewMethod, 'onsite');
    assert.equal(reinvited.latestInterview?.interviewAddress, '杭州市西湖区学院路 1 号');
    assert.equal(reinvited.latestInterview?.contactName, '新 HR');
    assert.equal(reinvited.latestInterview?.contactMobile, '13900003333');
    assert.equal(
      await realRuntime.prisma.applicationStatusHistory.count({
        where: {
          applicationId: contentFixture.applicationId,
          toStatus: ApplicationStatus.InterviewInvited,
        },
      }),
      invitedHistoryCount,
    );
    assert.equal(
      await realRuntime.prisma.interview.count({ where: { applicationId: contentFixture.applicationId } }),
      1,
    );
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 4);

    const beforeEmpty = await getLeadDetail(realRuntime.baseUrl, contentFixture.leadId, createdAdmin!.token);
    const emptyChange = await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
      realRuntime.baseUrl,
      unifiedPath(contentFixture.applicationId),
      {
        method: 'POST',
        headers: unifiedHeaders,
        body: JSON.stringify({
          contactTarget: 'candidate',
          applicationStatus: ApplicationStatus.InterviewInvited,
        }),
      },
    );
    assert.equal(emptyChange.status, 400);
    const afterEmpty = await getLeadDetail(realRuntime.baseUrl, contentFixture.leadId, createdAdmin!.token);
    assert.deepEqual(afterEmpty, beforeEmpty);
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 4);

    const originalTransaction = realRuntime.prisma.$transaction.bind(realRuntime.prisma);
    realRuntime.prisma.$transaction = async (callback: Parameters<typeof originalTransaction>[0]) => {
      if (typeof callback !== 'function') {
        return originalTransaction(callback as never);
      }

      return originalTransaction(async (tx) => {
        const wrappedTx = new Proxy(tx as object, {
          get(target, property, receiver) {
            if (property === 'applicationLeadFollowRecord') {
              const delegate = Reflect.get(target, property, receiver) as { create(args: Record<string, unknown>): Promise<unknown> };
              return {
                ...delegate,
                async create() {
                  throw new Error('forced follow record failure');
                },
              };
            }
            return Reflect.get(target, property, receiver);
          },
        });
        return (callback as (tx: object) => Promise<unknown>)(wrappedTx);
      });
    };

    const beforeFailure = await getLeadDetail(realRuntime.baseUrl, contentFixture.leadId, createdAdmin!.token);
    const txFailure = await requestJson<ApiSuccess<LeadDetail> | ApiFailure>(
      realRuntime.baseUrl,
      unifiedPath(contentFixture.applicationId),
      {
        method: 'POST',
        headers: unifiedHeaders,
        body: JSON.stringify({
          contactTarget: 'candidate',
          note: '事务失败时不能留下半成功记录',
          applicationStatus: ApplicationStatus.Viewed,
        }),
      },
    );
    assert.equal(txFailure.status, 400);
    realRuntime.prisma.$transaction = originalTransaction;
    const afterFailure = await getLeadDetail(realRuntime.baseUrl, contentFixture.leadId, createdAdmin!.token);
    assert.deepEqual(afterFailure, beforeFailure);
    assert.equal(await getUnifiedFollowupAuditCount(realRuntime.app, contentFixture.leadId), 4);

    await realRuntime.app.close();

    const restarted = await createApp('real');
    try {
      const reread = await getLeadDetail(restarted.baseUrl, contentFixture.leadId, createdAdmin!.token);
      assert.equal(reread.applicationStatus, ApplicationStatus.InterviewInvited);
      assert.equal(reread.latestInterview?.interviewId, invitedInterviewId);
      assert.equal(reread.latestInterview?.interviewTime, '2026-07-25T15:30:00.000Z');
      assert.equal(reread.latestInterview?.interviewMethod, 'onsite');
      assert.equal(reread.latestInterview?.interviewAddress, '杭州市西湖区学院路 1 号');
      assert.equal(reread.followRecords.at(-1)?.note, '统一入口代录面试邀约');
    } finally {
      await restarted.prisma.authSession.deleteMany({ where: { accountId: { in: [createdAdmin!.accountId, deniedAdmin!.accountId] } } });
      await restarted.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: [createdAdmin!.accountId, deniedAdmin!.accountId] } } });
      await restarted.prisma.authAccount.deleteMany({ where: { id: { in: [createdAdmin!.accountId, deniedAdmin!.accountId] } } });
      await restarted.prisma.applicationLeadFollowRecord.deleteMany({
        where: {
          leadId: {
            in: [statusOnlyFixture!.leadId, contentFixture!.leadId],
          },
        },
      });
      await restarted.prisma.applicationLead.deleteMany({
        where: {
          id: {
            in: [statusOnlyFixture!.leadId, contentFixture!.leadId],
          },
        },
      });
      await restarted.prisma.interviewStatusHistory.deleteMany({
        where: {
          interview: {
            applicationId: {
              in: [statusOnlyFixture!.applicationId, contentFixture!.applicationId],
            },
          },
        },
      });
      await restarted.prisma.interview.deleteMany({
        where: {
          applicationId: {
            in: [statusOnlyFixture!.applicationId, contentFixture!.applicationId],
          },
        },
      });
      await restarted.prisma.applicationStatusHistory.deleteMany({
        where: {
          applicationId: {
            in: [statusOnlyFixture!.applicationId, contentFixture!.applicationId],
          },
        },
      });
      await restarted.prisma.application.deleteMany({
        where: {
          id: {
            in: [statusOnlyFixture!.applicationId, contentFixture!.applicationId],
          },
        },
      });
      await restarted.app.close();
    }
    return;
  } finally {
    await realRuntime.app.close().catch(() => undefined);
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => {
  console.log('admin application lead unified followup http contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
