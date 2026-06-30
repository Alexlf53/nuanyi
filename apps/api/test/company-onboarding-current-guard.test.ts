import assert from 'node:assert/strict';
import { SharedErrorCode } from '@nuanyi/shared-kernel';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import {
  CompanyIndustry,
  CompanyNature,
  SubmitCompanyOnboardingInput
} from '../src/modules/domain/company-onboarding/company-onboarding.contracts';
import { CompanyOnboardingErrorCode } from '../src/modules/domain/company-onboarding/company-onboarding.errors';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';

const basePayload: SubmitCompanyOnboardingInput = {
  companyId: 'company-current-guard',
  adminMobile: '13900009999',
  companyName: '当前审核门禁公司',
  companyShortName: '门禁旧',
  unifiedSocialCreditCode: '91310000MA1GUARD01',
  legalPersonName: '梁测试',
  companyNature: '民营企业' satisfies CompanyNature,
  industry: '互联网/软件/信息技术' satisfies CompanyIndustry,
  registeredAddress: '上海市暖益路 1 号',
  accessibilityTags: ['可远程'],
  recruitmentContactName: '梁老师',
  recruitmentContactMobile: '13800138000',
  landlinePhone: '02112345678',
  contactEmail: 'liang@example.com',
  businessLicenseFile: {
    fileId: 'file-business-license-current-guard',
    fileName: 'business-license.png',
    fileUrl: 'https://assets.example.com/business-license.png',
    mimeType: 'image/png'
  }
};

function createService() {
  return new CompanyOnboardingDomainService(new CompanyOnboardingRepository());
}

function assertDomainError(error: unknown, code: CompanyOnboardingErrorCode) {
  assert.ok(error instanceof Error);
  assert.equal((error as { code?: string }).code, code);
}

function runCurrentGuardRegression() {
  const service = createService();

  const firstTask = service.submit(basePayload);
  const secondTask = service.submit({
    ...basePayload,
    companyShortName: '门禁新',
    registeredAddress: '上海市暖益路 2 号'
  });

  assert.throws(
    () => service.review({ auditTaskId: firstTask.auditTaskId, result: 'approved', reviewerId: 'admin-stale' }),
    (error) => {
      assertDomainError(error, CompanyOnboardingErrorCode.StaleAuditTask);
      assert.equal((error as { code?: string }).code, SharedErrorCode.StaleAuditTask);
      return true;
    }
  );

  const approvedTask = service.review({
    auditTaskId: secondTask.auditTaskId,
    result: 'approved',
    reviewerId: 'admin-current'
  });

  assert.equal(approvedTask.auditTaskId, secondTask.auditTaskId);
  assert.equal(approvedTask.status, 'approved');
  assert.equal(service.getLatestByCompanyId(basePayload.companyId)?.auditTaskId, secondTask.auditTaskId);
  assert.equal(service.getLatestByCompanyId(basePayload.companyId)?.status, 'approved');

  const currentListItems = service.list();
  const matchingItems = currentListItems.filter((item) => item.uniqueKey === secondTask.uniqueKey);

  assert.equal(matchingItems.length, 1);
  assert.equal(matchingItems[0]?.auditTaskId, secondTask.auditTaskId);
  assert.equal(matchingItems[0]?.status, 'approved');
}

function runRejectedLatestCanBeApprovedRegression() {
  const service = createService();
  const task = service.submit({
    ...basePayload,
    companyId: 'company-rejected-current-guard',
    adminMobile: '13900008888',
    companyName: '驳回改判门禁公司',
    companyShortName: '改判公司',
    unifiedSocialCreditCode: '91310000MA1GUARD02'
  });

  service.review({
    auditTaskId: task.auditTaskId,
    result: 'rejected',
    rejectReason: '资料需要复核',
    reviewerId: 'admin-reject'
  });

  const approvedTask = service.review({
    auditTaskId: task.auditTaskId,
    result: 'approved',
    reviewerId: 'admin-approve'
  });

  assert.equal(approvedTask.status, 'approved');
  assert.equal(approvedTask.rejectReason, null);
}

runCurrentGuardRegression();
runRejectedLatestCanBeApprovedRegression();

console.log('company onboarding current guard regression passed');
