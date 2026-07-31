import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import {
  ApplicationStatus,
  DeliveryLeadStatus,
  PLATFORM_ROLE_PERMISSION_PRESETS,
  PlatformPermissionCode,
  PlatformRoleCode,
} from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ApiSuccess<T> = { success: true; data: T };

type ApiFailure = { success?: false; error?: { code?: string; message?: string }; message?: string };

type Resume = {
  candidateId: string;
  candidateName?: string;
  resumeMobile?: string;
  wechat?: string;
  skills: string[];
};

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function boot() {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function ensurePlatformRoles(prisma: PrismaService) {
  await prisma.rbacPermission.createMany({
    data: Object.values(PlatformPermissionCode).map((code) => ({
      code,
      surface: 'platform',
      name: code,
      type: 'button',
      description: code,
    })),
    skipDuplicates: true,
  });
  for (const roleCode of [PlatformRoleCode.PlatformAdmin, PlatformRoleCode.Auditor, PlatformRoleCode.ServiceStaff]) {
    await prisma.rbacRole.upsert({
      where: { id: `platform:${roleCode}` },
      create: {
        id: `platform:${roleCode}`,
        surface: 'platform',
        code: roleCode,
        name: roleCode,
        status: 'active',
      },
      update: {},
    });
    await prisma.rbacRolePermission.createMany({
      data: PLATFORM_ROLE_PERMISSION_PRESETS[roleCode].map((permissionCode) => ({
        roleId: `platform:${roleCode}`,
        permissionCode,
      })),
      skipDuplicates: true,
    });
  }
}

async function createAdmin(prisma: PrismaService, baseUrl: string, roleCode: PlatformRoleCode) {
  const password = 'AdminLeadResume2026';
  const passwordHash = createPasswordHash(password);
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'platform', code: roleCode } });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `admin-lead-resume-${randomUUID()}`,
      phone: `1${randomUUID().replace(/\D/g, '').slice(0, 10)}`,
      displayName: '平台简历读取管理员',
      passwordHash: passwordHash.passwordHash,
      passwordSalt: passwordHash.passwordSalt,
      status: 'active',
      roleBindings: { create: { roleId: role.id } },
    },
  });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/admin/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ credential: account.phone, password }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

function resumePayload(candidateId: string) {
  return {
    resumeId: `resume-${candidateId}`,
    userId: candidateId,
    updatedAt: '2026-07-31T00:00:00.000Z',
    basicInfo: {
      name: '平台投递候选人',
      mobile: '13812345678',
      wechat: 'candidate-wechat-private',
      highestEducation: '本科',
      workYears: '3-5年',
    },
    disabilityInfo: { disabilityType: '肢体残疾', disabilityLevel: '三级' },
    jobExpectations: [],
    experienceSummary: { skills: ['TypeScript'], educationExperiences: [], workExperiences: [] },
    accessibilityTags: ['无障碍办公'],
    attachments: [],
    completenessScore: 100,
    missingRequiredFields: [],
  };
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  const runtime = await boot();
  const suffix = randomUUID();
  const ids = {
    accounts: [] as string[],
    applicationId: `admin-lead-resume-application-${suffix}`,
    leadId: `admin-lead-resume-lead-${suffix}`,
    candidateId: `admin-lead-resume-candidate-${suffix}`,
    jobId: `admin-lead-resume-job-${suffix}`,
  };

  try {
    await ensurePlatformRoles(runtime.prisma);
    const admin = await createAdmin(runtime.prisma, runtime.baseUrl, PlatformRoleCode.PlatformAdmin);
    const auditor = await createAdmin(runtime.prisma, runtime.baseUrl, PlatformRoleCode.Auditor);
    const otherStaff = await createAdmin(runtime.prisma, runtime.baseUrl, PlatformRoleCode.ServiceStaff);
    const scopedStaff = await createAdmin(runtime.prisma, runtime.baseUrl, PlatformRoleCode.ServiceStaff);
    ids.accounts.push(admin.accountId, auditor.accountId, otherStaff.accountId, scopedStaff.accountId);
    const now = new Date();
    await runtime.prisma.job.create({
      data: {
        id: ids.jobId,
        jobGroupId: `admin-lead-resume-group-${suffix}`,
        companyId: `admin-lead-resume-company-${suffix}`,
        companyName: '平台投递简历合同企业',
        title: '平台投递简历合同职位',
        salaryMode: 'range',
        salaryMin: 5000,
        salaryMax: 8000,
        salaryMonths: 12,
        headcount: 1,
        experienceRequirement: '不限',
        educationRequirement: '不限',
        tags: [],
        accessibilityTags: [],
        description: '合同职位',
        province: '浙江省',
        city: '杭州市',
        address: '西湖区',
        longitude: 120.1,
        latitude: 30.2,
        status: 'published',
        publishedAt: now,
        latestUpdatedAt: now,
      },
    });
    await runtime.prisma.candidateProfile.create({ data: { userId: ids.candidateId, resume: resumePayload(ids.candidateId) } });
    await runtime.prisma.application.create({
      data: {
        id: ids.applicationId,
        userId: ids.candidateId,
        companyId: `admin-lead-resume-company-${suffix}`,
        companyName: '平台投递简历合同企业',
        jobId: ids.jobId,
        jobGroupId: `admin-lead-resume-group-${suffix}`,
        jobTitle: '平台投递简历合同职位',
        jobSnapshot: {},
        resumeSnapshotId: `admin-lead-resume-snapshot-${suffix}`,
        resumeSnapshot: resumePayload(ids.candidateId),
        status: ApplicationStatus.Submitted,
        statusSource: 'user',
        submittedAt: now,
        lead: {
          create: {
            id: ids.leadId,
            source: 'application',
            userId: ids.candidateId,
            candidateName: '平台投递候选人',
            candidateMobileMasked: '138****5678',
            companyId: `admin-lead-resume-company-${suffix}`,
            companyName: '平台投递简历合同企业',
            jobId: ids.jobId,
            jobTitle: '平台投递简历合同职位',
            applicationStatus: ApplicationStatus.Submitted,
            leadStatus: DeliveryLeadStatus.PendingFollow,
            statusStartedAt: now,
            assignedTo: otherStaff.accountId,
            assignedStaffId: otherStaff.accountId,
            priority: 'normal',
          },
        },
      },
    });

    const path = `/api/v1/admin/application-leads/${ids.leadId}/resume`;
    assert.equal((await request<ApiFailure>(runtime.baseUrl, path)).status, 401);
    assert.equal((await request<ApiFailure>(runtime.baseUrl, path, {
      headers: { authorization: `Bearer ${auditor.token}` },
    })).status, 403);
    assert.equal((await request<ApiFailure>(runtime.baseUrl, path, {
      headers: { authorization: `Bearer ${scopedStaff.token}` },
    })).status, 403);
    assert.equal((await request<ApiFailure>(runtime.baseUrl, `/api/v1/admin/application-leads/missing-${suffix}/resume`, {
      headers: { authorization: `Bearer ${admin.token}` },
    })).status, 404);

    const allowed = await request<ApiSuccess<Resume> | ApiFailure>(runtime.baseUrl, path, {
      headers: { authorization: `Bearer ${admin.token}` },
    });
    assert.equal(allowed.status, 200, JSON.stringify(allowed.body));
    assert.equal(allowed.body.success, true);
    const resume = (allowed.body as ApiSuccess<Resume>).data;
    assert.equal(resume.candidateId, ids.candidateId);
    assert.equal(resume.candidateName, '平台投递候选人');
    assert.deepEqual(resume.skills, ['TypeScript']);
    assert.notEqual(resume.resumeMobile, '13812345678');
    assert.notEqual(resume.wechat, 'candidate-wechat-private');
  } finally {
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: ids.accounts } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: ids.accounts } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: ids.accounts } } });
    await runtime.prisma.applicationLead.deleteMany({ where: { id: ids.leadId } });
    await runtime.prisma.application.deleteMany({ where: { id: ids.applicationId } });
    await runtime.prisma.candidateProfile.deleteMany({ where: { userId: ids.candidateId } });
    await runtime.prisma.job.deleteMany({ where: { id: ids.jobId } });
    await runtime.app.close();
  }
}

void main();
