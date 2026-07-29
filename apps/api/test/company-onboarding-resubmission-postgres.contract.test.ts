import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const app = await NestFactory.create(AppModule, { logger: false });
  const prisma = app.get(PrismaService);
  const service = app.get(CompanyOnboardingDomainService);
  const companyId = `company-onboarding-resubmission-${randomUUID()}`;
  const licenseFileId = `company-onboarding-license-${randomUUID()}`;
  let auditTaskId: string | undefined;

  try {
    const first = await service.submit(createSubmission(companyId, licenseFileId, '认证重提企业'));
    auditTaskId = first.auditTaskId;
    const rejected = await service.reviewRuntime({
      auditTaskId: first.auditTaskId,
      result: 'rejected',
      rejectReason: '请补充认证资料',
      reviewerId: 'company-onboarding-reviewer',
    });
    const resubmitted = await service.submit(createSubmission(companyId, licenseFileId, '认证重提企业（已补充）'));

    assert.equal(rejected.status, 'rejected');
    assert.equal(resubmitted.auditTaskId, first.auditTaskId);
    assert.equal(resubmitted.status, 'platform_pending');

    const tasks = await prisma.companyOnboardingAuditTask.findMany({ where: { companyId } });
    assert.equal(tasks.length, 1);
    assert.equal(tasks[0]?.id, first.auditTaskId);
    assert.equal(tasks[0]?.status, 'platform_pending');
    assert.equal(tasks[0]?.companyName, '认证重提企业（已补充）');

    const history = await prisma.companyOnboardingAuditHistory.findMany({
      where: { auditTaskId: first.auditTaskId },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: { auditTaskId: true, operation: true, fromStatus: true, toStatus: true },
    });
    assert.deepEqual(history, [
      { auditTaskId: first.auditTaskId, operation: '企业提交审核', fromStatus: null, toStatus: 'platform_pending' },
      { auditTaskId: first.auditTaskId, operation: '平台审核驳回', fromStatus: 'platform_pending', toStatus: 'rejected' },
      { auditTaskId: first.auditTaskId, operation: '企业提交审核', fromStatus: 'rejected', toStatus: 'platform_pending' },
    ]);

    const list = await service.listForAdmin({
      keyword: '认证重提企业（已补充）',
      page: 1,
      pageSize: 20,
    });
    assert.equal(list.totalItems, 1);
    assert.equal(list.items[0]?.task.auditTaskId, first.auditTaskId);
    assert.equal(list.items[0]?.task.status, 'platform_pending');
    assert.equal(list.items[0]?.auditHistoryCount, 3);
  } finally {
    if (auditTaskId) {
      await prisma.companyOnboardingOperationLog.deleteMany({ where: { auditTaskId } });
      await prisma.companyOnboardingAuditHistory.deleteMany({ where: { auditTaskId } });
    }
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId } });
    await prisma.file.deleteMany({ where: { id: licenseFileId } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

function createSubmission(companyId: string, licenseFileId: string, companyName: string) {
  return {
    companyId,
    adminMobile: '13800138000',
    companyName,
    companyShortName: '认证重提',
    unifiedSocialCreditCode: '91330100RESUBMIT01',
    legalPersonName: '认证负责人',
    companyNature: '民营企业' as const,
    companySize: '20-99人' as const,
    industry: '互联网/软件/信息技术' as const,
    registeredAddress: '浙江省杭州市西湖区认证路 1 号',
    accessibilityTags: ['可远程'] as const,
    recruitmentContactName: '认证联系人',
    recruitmentContactMobile: '13800138001',
    businessLicenseFile: {
      fileId: licenseFileId,
      fileName: 'license.png',
      fileUrl: '/materials/dev/company-onboarding-resubmission-license.png',
      mimeType: 'image/png',
    },
  };
}

void main()
  .then(() => console.log('company onboarding resubmission PostgreSQL contract passed'))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
