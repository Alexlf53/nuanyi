import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { JobStatus, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type Success<T> = { success: true; data: T };
type ErrorBody = { success: false; error: { code: string } };
type Batch = {
  items: Array<{ taskId: string; success: boolean; error?: { code: string } }>;
};
const request = async <T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
) => {
  const response = await fetch(baseUrl + path, init);
  return { status: response.status, body: (await response.json()) as T };
};
const headers = (token?: string) => ({
  'content-type': 'application/json',
  ...(token ? { authorization: 'Bearer ' + token } : {}),
});

async function createAdmin(
  prisma: PrismaService,
  baseUrl: string,
  roleCode: PlatformRoleCode,
) {
  const password = createPasswordHash('BatchApprove2026');
  const permissionCode =
    roleCode === PlatformRoleCode.ServiceStaff
      ? 'platform:audit:read'
      : 'platform:audit:review';
  await prisma.rbacPermission.upsert({
    where: { code: permissionCode },
    create: {
      code: permissionCode,
      surface: 'platform',
      name: permissionCode,
      type: 'button',
      description: '批量审核合同',
    },
    update: {},
  });
  const role = await prisma.rbacRole.create({
    data: {
      id: 'batch-approve-role-' + randomUUID(),
      surface: 'platform',
      code: 'batch_approve_' + randomUUID().replace(/-/g, ''),
      name: '批量审核合同角色',
      rolePermissions: { create: [{ permissionCode }] },
    },
  });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: 'batch-approve-' + randomUUID(),
      phone:
        '1' +
        String(Date.now() + Math.floor(Math.random() * 100000)).slice(-10),
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
    },
  });
  await prisma.rbacAccountRole.create({
    data: { accountId: account.id, roleId: role.id },
  });
  const login = await request<{ token: string }>(
    baseUrl,
    '/api/v1/admin/auth/login/password',
    {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        credential: account.phone,
        password: 'BatchApprove2026',
      }),
    },
  );
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const ids = {
    accounts: [] as string[],
    roles: [] as string[],
    jobs: [] as string[],
    jobTasks: [] as string[],
    disabilities: [] as string[],
  };
  try {
    const admin = await createAdmin(
      prisma,
      baseUrl,
      PlatformRoleCode.PlatformAdmin,
    );
    const denied = await createAdmin(
      prisma,
      baseUrl,
      PlatformRoleCode.ServiceStaff,
    );
    const other = await createAdmin(
      prisma,
      baseUrl,
      PlatformRoleCode.PlatformAdmin,
    );
    ids.accounts.push(admin.accountId, denied.accountId, other.accountId);
    ids.roles.push(
      ...(
        await prisma.rbacAccountRole.findMany({
          where: { accountId: { in: ids.accounts } },
          select: { roleId: true },
        })
      ).map((binding) => binding.roleId),
    );
    const now = new Date();
    for (const status of [JobStatus.PendingAudit, JobStatus.Approved]) {
      const jobId = 'batch-job-' + randomUUID();
      const taskId = 'batch-task-' + randomUUID();
      ids.jobs.push(jobId);
      ids.jobTasks.push(taskId);
      await prisma.job.create({
        data: {
          id: jobId,
          jobGroupId: 'group-' + randomUUID(),
          companyId: 'company-' + randomUUID(),
          companyName: '合同企业',
          publisherAccountId: 'enterprise-publisher-' + randomUUID(),
          title: '合同职位',
          salaryMode: 'range',
          salaryMin: 5000,
          salaryMax: 7000,
          salaryMonths: 12,
          headcount: 1,
          experienceRequirement: '不限',
          educationRequirement: '不限',
          tags: [],
          accessibilityTags: [],
          description: '合同',
          province: '浙江省',
          city: '杭州市',
          address: '地址',
          latitude: 30,
          longitude: 120,
          status,
          submittedAt: now,
          reviewedAt: status === JobStatus.Approved ? now : null,
          latestUpdatedAt: now,
          currentAuditTaskId: taskId,
        },
      });
      await prisma.jobAuditTask.create({
        data: {
          id: taskId,
          auditType: 'job_posting',
          jobId,
          jobGroupId: 'group-' + randomUUID(),
          companyId: 'company',
          companyName: '合同企业',
          title: '合同职位',
          status,
          submittedAt: now,
          reviewedAt: status === JobStatus.Approved ? now : null,
          latestUpdatedAt: now,
        },
      });
    }
    const jobBody = JSON.stringify({ taskIds: ids.jobTasks });
    assert.equal(
      (
        await request<ErrorBody>(
          baseUrl,
          '/api/v1/admin/job-posting-audit-tasks/batch-approve',
          { method: 'POST', headers: headers(), body: jobBody },
        )
      ).status,
      401,
    );
    assert.equal(
      (
        await request<ErrorBody>(
          baseUrl,
          '/api/v1/admin/job-posting-audit-tasks/batch-approve',
          { method: 'POST', headers: headers(denied.token), body: jobBody },
        )
      ).status,
      403,
    );
    const jobs = await request<Success<Batch>>(
      baseUrl,
      '/api/v1/admin/job-posting-audit-tasks/batch-approve',
      { method: 'POST', headers: headers(admin.token), body: jobBody },
    );
    assert.equal(jobs.status, 201, JSON.stringify(jobs.body));
    assert.deepEqual(
      jobs.body.data.items.map((item) => item.success),
      [true, false],
    );
    assert.equal(
      await prisma.jobAuditHistory.count({
        where: { auditTaskId: ids.jobTasks[0], operation: '平台审核通过' },
      }),
      1,
    );
    const approvedJob = await prisma.job.findUniqueOrThrow({
      where: { id: ids.jobs[0] },
    });
    assert.notEqual(approvedJob.publisherAccountId, admin.accountId);
    const singleTerminalJob = await request<ErrorBody>(
      baseUrl,
      '/api/v1/admin/job-posting-audit-tasks/' + ids.jobTasks[1] + '/reviews',
      {
        method: 'POST',
        headers: headers(admin.token),
        body: JSON.stringify({ result: 'approved' }),
      },
    );
    assert.equal(
      singleTerminalJob.status,
      409,
      JSON.stringify(singleTerminalJob.body),
    );
    assert.equal(
      (
        await request<ErrorBody>(
          baseUrl,
          '/api/v1/admin/job-posting-audit-tasks/batch-approve',
          {
            method: 'POST',
            headers: headers(admin.token),
            body: JSON.stringify({
              taskIds: [ids.jobTasks[1], ids.jobTasks[1]],
            }),
          },
        )
      ).status,
      400,
    );
    for (const [status, reviewerId] of [
      ['platform_pending', null],
      ['approved', null],
      ['platform_pending', other.accountId],
    ] as const) {
      const id = 'batch-disability-' + randomUUID();
      ids.disabilities.push(id);
      await prisma.disabilityCertificationApplication.create({
        data: {
          auditTaskId: id,
          auditType: 'disability_certificate',
          userId: 'user-' + randomUUID(),
          applicantName: '用户',
          applicantMobile: '13800000000',
          applicantMobileMasked: '138****0000',
          applicantRealName: '用户',
          disabilityType: '肢体残疾',
          disabilityLevel: '三级',
          certificateNumber: 'certificate-' + randomUUID(),
          certificateNumberMasked: 'certificate',
          status,
          submittedAt: now,
          reviewedAt: status === 'approved' ? now : null,
          latestUpdatedAt: now,
          reviewerId,
        },
      });
    }
    const disabilityBody = JSON.stringify({ taskIds: ids.disabilities });
    assert.equal(
      (
        await request<ErrorBody>(
          baseUrl,
          '/api/v1/admin/disability-certification-audit-tasks/batch-approve',
          { method: 'POST', headers: headers(), body: disabilityBody },
        )
      ).status,
      401,
    );
    assert.equal(
      (
        await request<ErrorBody>(
          baseUrl,
          '/api/v1/admin/disability-certification-audit-tasks/batch-approve',
          {
            method: 'POST',
            headers: headers(denied.token),
            body: disabilityBody,
          },
        )
      ).status,
      403,
    );
    const disabilities = await request<Success<Batch>>(
      baseUrl,
      '/api/v1/admin/disability-certification-audit-tasks/batch-approve',
      { method: 'POST', headers: headers(admin.token), body: disabilityBody },
    );
    assert.equal(disabilities.status, 201, JSON.stringify(disabilities.body));
    assert.deepEqual(
      disabilities.body.data.items.map((item) => item.success),
      [true, false, false],
    );
    assert.equal(
      disabilities.body.data.items[2]?.error?.code,
      'AUTH_DATA_SCOPE_DENIED',
    );
    assert.equal(
      await prisma.disabilityCertificationOperationLog.count({
        where: {
          application: { auditTaskId: ids.disabilities[0] },
          operation: '平台审核通过',
        },
      }),
      1,
    );
    assert.equal(
      (
        await request<ErrorBody>(
          baseUrl,
          '/api/v1/admin/disability-certification-audit-tasks/batch-approve',
          {
            method: 'POST',
            headers: headers(admin.token),
            body: JSON.stringify({ taskIds: [] }),
          },
        )
      ).status,
      400,
    );
  } finally {
    await prisma.stationMessage.deleteMany({
      where: { relatedId: { in: ids.disabilities } },
    });
    await prisma.disabilityCertificationOperationLog.deleteMany({
      where: { application: { auditTaskId: { in: ids.disabilities } } },
    });
    await prisma.disabilityCertificationStatusHistory.deleteMany({
      where: { application: { auditTaskId: { in: ids.disabilities } } },
    });
    await prisma.disabilityCertificationApplication.deleteMany({
      where: { auditTaskId: { in: ids.disabilities } },
    });
    await prisma.jobOperationLog.deleteMany({
      where: { auditTaskId: { in: ids.jobTasks } },
    });
    await prisma.jobAuditHistory.deleteMany({
      where: { auditTaskId: { in: ids.jobTasks } },
    });
    await prisma.jobAuditTask.deleteMany({
      where: { id: { in: ids.jobTasks } },
    });
    await prisma.job.deleteMany({ where: { id: { in: ids.jobs } } });
    await prisma.authSession.deleteMany({
      where: { accountId: { in: ids.accounts } },
    });
    await prisma.rbacAccountRole.deleteMany({
      where: { accountId: { in: ids.accounts } },
    });
    await prisma.authAccount.deleteMany({
      where: { id: { in: ids.accounts } },
    });
    await prisma.rbacRole.deleteMany({ where: { id: { in: ids.roles } } });
    await app.close();
  }
}
void main().then(() =>
  console.log('admin batch approve PostgreSQL HTTP contract passed'),
);
