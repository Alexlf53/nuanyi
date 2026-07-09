import assert from 'node:assert/strict';
import {
  EnterprisePermissionCode,
  PlatformPermissionCode,
  PlatformRoleCode,
} from '@nuanyi/shared-kernel';
import { InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { AdminRbacApplicationService } from '../src/modules/apps/admin/rbac/rbac.application-service';
import { EnterpriseRbacApplicationService } from '../src/modules/apps/enterprise/rbac/rbac.application-service';
import { EnterpriseCompanyOnboardingApplicationService } from '../src/modules/apps/enterprise/company-onboarding/company-onboarding.application-service';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { AppConfigService } from '../src/modules/foundation/config/config.service';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';

async function runMvpMainlineProfileRbacContract() {
  const auditLog = new InProcessAuditLogWriter();

  const adminRbac = new AdminRbacApplicationService(auditLog, new AdminSessionService());
  const adminSaved = await adminRbac.saveRole(
    PlatformRoleCode.ServiceStaff,
    [PlatformPermissionCode.DashboardRead],
    { accountId: 'admin-contract-1' },
  );
  assert.deepEqual(adminSaved.permissionCodes, [PlatformPermissionCode.DashboardRead]);

  const enterpriseRbac = new EnterpriseRbacApplicationService(auditLog, new EnterpriseSessionService());
  const enterpriseSaved = await enterpriseRbac.saveRole(
    'enterprise_hr',
    [EnterprisePermissionCode.ApplicationView],
    { companyId: 'company-1', accountId: 'enterprise-account-1' },
  );
  assert.deepEqual(enterpriseSaved.permissionCodes, [EnterprisePermissionCode.ApplicationView]);

  const enterpriseProfile = new EnterpriseCompanyOnboardingApplicationService(
    new CompanyOnboardingDomainService(new CompanyOnboardingRepository()),
    new EnterpriseSessionService(),
    new AppConfigService(),
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
    auditLog,
  );
  const savedProfile = await enterpriseProfile.submit(
    { companyId: 'company-profile-1', accountId: '13800138000' },
    {
      companyId: 'company-profile-1',
      companyName: '暖益资料公司',
      companyShortName: '暖益资料',
      unifiedSocialCreditCode: '91330100MVPPROF001',
      legalPersonName: '梁启明',
      companyNature: '民营企业',
      industry: '互联网/软件/信息技术',
      registeredAddress: '杭州市暖益路 88 号',
      accessibilityTags: ['可远程'],
      recruitmentContactName: '企业管理员',
      recruitmentContactMobile: '13800138000',
      logoFile: {
        fileId: 'file-logo-profile-1',
        fileName: 'logo.png',
        fileUrl: '/materials/dev/company-profile-1/logo.png',
        mimeType: 'image/png',
      },
      businessLicenseFile: {
        fileId: 'file-license-profile-1',
        fileName: 'license.pdf',
        fileUrl: '/materials/dev/company-profile-1/license.pdf',
        mimeType: 'application/pdf',
      },
    },
  );
  assert.equal(savedProfile.company.logoFile?.fileId, 'file-logo-profile-1');

  const envelopes = auditLog.listEnvelopes();
  assert.equal(envelopes.some((item) => item.resourceKind === 'application' && item.action === 'update'), true);
}

void runMvpMainlineProfileRbacContract().then(() => {
  console.log('mvp mainline profile rbac contract passed');
});
