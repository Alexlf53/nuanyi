import assert from 'node:assert/strict';
import { BadRequestException } from '@nestjs/common';
import { AuditLogWriteEvent, InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { EnterpriseCompanyOnboardingApplicationService } from '../src/modules/apps/enterprise/company-onboarding/company-onboarding.application-service';
import { MiniappResumeApplicationService } from '../src/modules/apps/miniapp/resume/resume.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { AppConfigService } from '../src/modules/foundation/config/config.service';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';

class RecordingAuditLogWriter extends InProcessAuditLogWriter {
  readonly events: AuditLogWriteEvent[] = [];

  override async write(event: AuditLogWriteEvent) {
    this.events.push(event);
    return super.write(event);
  }
}

function createMiniappService() {
  return new MiniappResumeApplicationService(
    new ResumeLeadDomainService(new ResumeLeadRepository(), null, null, new InProcessAuditLogWriter()),
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
  );
}

function createEnterpriseService() {
  const auditWriter = new RecordingAuditLogWriter();
  return {
    auditWriter,
    service: new EnterpriseCompanyOnboardingApplicationService(
    new CompanyOnboardingDomainService(new CompanyOnboardingRepository()),
    new EnterpriseSessionService(new HeaderSessionAdapter()),
    new AppConfigService(),
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
    auditWriter,
    ),
  };
}

async function runProfileCompanyMaintenanceContract() {
  const miniapp = createMiniappService();
  const miniappScope = { userId: 'user-demo-1' };

  const initialExpectation = miniapp.getCurrentJobExpectation(miniappScope);
  const savedPosition = await miniapp.saveCurrentJobExpectationSegment(miniappScope, {
    expectedPosition: '数据标注员',
  });
  assert.equal(savedPosition.expectedPosition, '数据标注员');
  assert.deepEqual(savedPosition.expectedCities, initialExpectation.expectedCities);

  const savedSalary = await miniapp.saveCurrentJobExpectationSegment(miniappScope, {
    salaryMode: 'range',
    expectedSalary: '6000-8000',
    jobSeekingStatus: 'actively_looking',
  });
  assert.equal(savedSalary.expectedPosition, '数据标注员');
  assert.equal(savedSalary.expectedSalary, '6000-8000');
  assert.equal(savedSalary.salaryMode, 'range');
  assert.equal(savedSalary.jobSeekingStatus, 'actively_looking');

  await assert.rejects(
    () => miniapp.saveCurrentJobExpectationSegment(miniappScope, { expectedPosition: '' }),
    BadRequestException,
  );

  const savedAddress = await miniapp.saveCurrentAddressProfile(miniappScope, {
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    detailAddress: '文三路 90 号',
    longitude: 120.111111,
    latitude: 30.222222,
  });
  assert.equal(savedAddress.address, '浙江省杭州市西湖区文三路 90 号');
  assert.equal(miniapp.getCurrentAddressProfile(miniappScope).district, '西湖区');

  const { service: enterprise, auditWriter } = createEnterpriseService();
  const enterpriseScope = {
    companyId: 'company-profile-maintenance-1',
    accountId: '13800138000',
    roleCode: EnterpriseRoleCode.Admin,
  };
  const created = await enterprise.saveCompanyProfile(enterpriseScope, {
    companyName: '暖益维护公司',
    companyShortName: '暖益维护',
    unifiedSocialCreditCode: '91330100MAINT00001',
    legalPersonName: '梁启明',
    companyNature: '民营企业',
    industry: '互联网/软件/信息技术',
    registeredAddress: '杭州市暖益路 88 号',
    accessibilityTags: ['可远程'],
    recruitmentContactName: '企业管理员',
    recruitmentContactMobile: '13800138000',
    companyBenefits: ['五险一金', '年度体检'],
    companyIntroduction: '面向残疾人就业服务的科技企业。',
    mainBusiness: '无障碍招聘服务',
    talentDevelopment: '导师制与成长路径。',
    logoFile: {
      fileId: 'file-logo-maintenance-1',
      fileName: 'logo.png',
      fileUrl: '/materials/dev/company-profile-maintenance-1/logo.png',
      mimeType: 'image/png',
    },
    businessLicenseFile: {
      fileId: 'file-license-maintenance-1',
      fileName: 'license.pdf',
      fileUrl: '/materials/dev/company-profile-maintenance-1/license.pdf',
      mimeType: 'application/pdf',
    },
  });
  assert.equal(created.company.companyShortName, '暖益维护');
  assert.deepEqual(created.company.companyBenefits, ['五险一金', '年度体检']);
  assert.equal(
    auditWriter.events.some((event) =>
      event.actorKind === 'enterprise' &&
      event.action === 'update' &&
      event.outcome === 'accepted' &&
      event.correlationId === 'company-profile-maintenance-1:company-profile',
    ),
    true,
  );

  const patched = await enterprise.saveCompanyProfile(enterpriseScope, {
    companyShortName: '暖益维护更新',
    recruitmentContactMobile: '13800138001',
  });
  assert.equal(patched.company.companyShortName, '暖益维护更新');
  assert.equal(patched.company.industry, '互联网/软件/信息技术');
  assert.equal(patched.company.mainBusiness, '无障碍招聘服务');
  assert.equal(patched.company.logoFile?.fileId, 'file-logo-maintenance-1');
  assert.equal(patched.company.businessLicenseFile?.fileId, 'file-license-maintenance-1');

  const clearedLogo = await enterprise.saveCompanyProfile(enterpriseScope, {
    logoFilePatch: {
      action: 'clear',
    },
  });
  assert.equal(clearedLogo.company.logoFile, null);
  assert.equal(clearedLogo.company.businessLicenseFile?.fileId, 'file-license-maintenance-1');

  const replacedLicense = await enterprise.saveCompanyProfile(enterpriseScope, {
    businessLicenseFilePatch: {
      action: 'replace',
      file: {
        fileId: 'file-license-maintenance-2',
        fileName: 'license-v2.pdf',
        fileUrl: '/materials/dev/company-profile-maintenance-1/license-v2.pdf',
        mimeType: 'application/pdf',
        fileSize: 4096,
      },
    },
  });
  assert.equal(replacedLicense.company.logoFile, null);
  assert.equal(replacedLicense.company.businessLicenseFile?.fileId, 'file-license-maintenance-2');
  assert.equal(replacedLicense.company.businessLicenseFile?.fileSize, 4096);

  const clearedLicense = await enterprise.saveCompanyProfile(enterpriseScope, {
    businessLicenseFilePatch: {
      action: 'clear',
    },
  });
  assert.equal(clearedLicense.company.businessLicenseFile, null);
  assert.equal((await enterprise.getCompanyProfile(enterpriseScope)).company.recruitmentContactMobile, '13800138001');

  await assert.rejects(
    () => enterprise.saveCompanyProfile(enterpriseScope, { recruitmentContactName: '' }),
    BadRequestException,
  );
}

if (process.argv[1]?.endsWith('profile-company-maintenance-contract.test.ts')) {
  void runProfileCompanyMaintenanceContract().then(() => {
    console.log('profile company maintenance contract passed');
  });
}
