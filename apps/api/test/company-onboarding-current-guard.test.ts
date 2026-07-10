import assert from 'node:assert/strict';
import { SharedErrorCode } from '@nuanyi/shared-kernel';
import { EnterpriseCompanyOnboardingApplicationService } from '../src/modules/apps/enterprise/company-onboarding/company-onboarding.application-service';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import {
  CompanyOnboardingAuditConfig,
  CompanyIndustry,
  CompanyNature,
  SubmitCompanyOnboardingInput
} from '../src/modules/domain/company-onboarding/company-onboarding.contracts';
import { CompanyOnboardingErrorCode } from '../src/modules/domain/company-onboarding/company-onboarding.errors';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { AppConfigService } from '../src/modules/foundation/config/config.service';
import { InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';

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

async function runCurrentGuardRegression() {
  const service = createService();

  const firstTask = await service.submit(basePayload);
  const secondTask = await service.submit({
    ...basePayload,
    companyShortName: '门禁新',
    registeredAddress: '上海市暖益路 2 号'
  });

  await assert.rejects(
    () => service.review({ auditTaskId: firstTask.auditTaskId, result: 'approved', reviewerId: 'admin-stale' }),
    (error) => {
      assertDomainError(error, CompanyOnboardingErrorCode.StaleAuditTask);
      assert.equal((error as { code?: string }).code, SharedErrorCode.StaleAuditTask);
      return true;
    }
  );

  const approvedTask = await service.review({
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

async function runRejectedLatestCanBeApprovedRegression() {
  const service = createService();
  const task = await service.submit({
    ...basePayload,
    companyId: 'company-rejected-current-guard',
    adminMobile: '13900008888',
    companyName: '驳回改判门禁公司',
    companyShortName: '改判公司',
    unifiedSocialCreditCode: '91310000MA1GUARD02'
  });

  await service.review({
    auditTaskId: task.auditTaskId,
    result: 'rejected',
    rejectReason: '资料需要复核',
    reviewerId: 'admin-reject'
  });

  const approvedTask = await service.review({
    auditTaskId: task.auditTaskId,
    result: 'approved',
    reviewerId: 'admin-approve'
  });

  assert.equal(approvedTask.status, 'approved');
  assert.equal(approvedTask.rejectReason, null);
}

async function runAuditFlagSubmissionRegression() {
  const cases: Array<{
    name: string;
    config: CompanyOnboardingAuditConfig;
    expectedStatus: 'third_party_pending' | 'platform_pending' | 'approved';
  }> = [
    {
      name: 'platform audit only',
      config: { enableThirdPartyVerification: false, enablePlatformAudit: true },
      expectedStatus: 'platform_pending'
    },
    {
      name: 'no third-party verification and no platform audit',
      config: { enableThirdPartyVerification: false, enablePlatformAudit: false },
      expectedStatus: 'approved'
    },
    {
      name: 'third-party verification before platform audit',
      config: { enableThirdPartyVerification: true, enablePlatformAudit: true },
      expectedStatus: 'third_party_pending'
    },
    {
      name: 'third-party verification without platform audit',
      config: { enableThirdPartyVerification: true, enablePlatformAudit: false },
      expectedStatus: 'third_party_pending'
    }
  ];

  for (const item of cases) {
    const service = createService();
    const index = cases.indexOf(item);
    const task = await service.submit(
      {
        ...basePayload,
        companyId: `company-flags-${index}`,
        companyName: `开关组合${index}公司`,
        unifiedSocialCreditCode: `91310000MA1F${String(index).padStart(6, '0')}`
      },
      item.config
    );

    assert.equal(task.status, item.expectedStatus, item.name);
    assert.equal(task.authStatus, item.expectedStatus, item.name);
    assert.notEqual(task.status, 'risk_review', item.name);
  }
}

async function runThirdPartyResultRegression() {
  const service = createService();
  const pendingPlatformTask = await service.submit(
    {
      ...basePayload,
      companyId: 'company-third-party-platform-pass',
      companyName: '三方通过待平台公司',
      unifiedSocialCreditCode: '91310000MA1FLG1010'
    },
    { enableThirdPartyVerification: true, enablePlatformAudit: true }
  );

  const platformPendingTask = await service.applyThirdPartyVerificationResult({
    auditTaskId: pendingPlatformTask.auditTaskId,
    result: 'passed',
    reason: '第三方认证通过',
    config: { enableThirdPartyVerification: true, enablePlatformAudit: true }
  });

  assert.equal(platformPendingTask.status, 'platform_pending');
  assert.equal(platformPendingTask.rejectReason, null);

  const directApprovedTask = await service.submit(
    {
      ...basePayload,
      companyId: 'company-third-party-direct-pass',
      companyName: '三方通过直通公司',
      unifiedSocialCreditCode: '91310000MA1FLG1020'
    },
    { enableThirdPartyVerification: true, enablePlatformAudit: false }
  );

  const approvedTask = await service.applyThirdPartyVerificationResult({
    auditTaskId: directApprovedTask.auditTaskId,
    result: 'passed',
    config: { enableThirdPartyVerification: true, enablePlatformAudit: false }
  });

  assert.equal(approvedTask.status, 'approved');

  const rejectedTask = await service.submit(
    {
      ...basePayload,
      companyId: 'company-third-party-fail',
      companyName: '三方失败公司',
      unifiedSocialCreditCode: '91310000MA1FLG1030'
    },
    { enableThirdPartyVerification: true, enablePlatformAudit: false }
  );

  const failedTask = await service.applyThirdPartyVerificationResult({
    auditTaskId: rejectedTask.auditTaskId,
    result: 'failed',
    reason: '第三方认证失败',
    config: { enableThirdPartyVerification: true, enablePlatformAudit: false }
  });

  assert.equal(failedTask.status, 'rejected');
  assert.equal(failedTask.rejectReason, '第三方认证失败');
}

async function runApplicationConfigRegression() {
  const previousThirdParty = process.env.ENABLE_COMPANY_ONBOARDING_THIRD_PARTY_VERIFICATION;
  const previousPlatformAudit = process.env.ENABLE_COMPANY_ONBOARDING_PLATFORM_AUDIT;

  try {
    process.env.ENABLE_COMPANY_ONBOARDING_THIRD_PARTY_VERIFICATION = 'false';
    process.env.ENABLE_COMPANY_ONBOARDING_PLATFORM_AUDIT = 'false';

    const service = new EnterpriseCompanyOnboardingApplicationService(
      createService(),
      new EnterpriseSessionService(),
      new AppConfigService(),
      new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
      new InProcessAuditLogWriter(),
    );
    const result = await service.submit(
      { companyId: 'company-app-config', accountId: '13900007777' },
      {
        ...basePayload,
        companyId: 'company-app-config',
        companyName: '配置直通公司',
        unifiedSocialCreditCode: '91310000MA1FLG1040'
      }
    );

    assert.equal(result.authStatus, 'approved');
  } finally {
    if (previousThirdParty === undefined) {
      delete process.env.ENABLE_COMPANY_ONBOARDING_THIRD_PARTY_VERIFICATION;
    } else {
      process.env.ENABLE_COMPANY_ONBOARDING_THIRD_PARTY_VERIFICATION = previousThirdParty;
    }

    if (previousPlatformAudit === undefined) {
      delete process.env.ENABLE_COMPANY_ONBOARDING_PLATFORM_AUDIT;
    } else {
      process.env.ENABLE_COMPANY_ONBOARDING_PLATFORM_AUDIT = previousPlatformAudit;
    }
  }
}

void (async () => {
  await runCurrentGuardRegression();
  await runRejectedLatestCanBeApprovedRegression();
  await runAuditFlagSubmissionRegression();
  await runThirdPartyResultRegression();
  await runApplicationConfigRegression();
  console.log('company onboarding current guard regression passed');
})();
