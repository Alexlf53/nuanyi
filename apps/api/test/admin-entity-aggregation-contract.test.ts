import assert from 'node:assert/strict';
import { AuditStatus, JobStatus } from '@nuanyi/shared-kernel';
import { AdminEntityAggregationApplicationService } from '../src/modules/apps/admin/entities/entity-aggregation.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import { DisabilityCertificationRepository } from '../src/modules/domain/disability-certification/disability-certification.repository';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

async function runAdminEntityAggregationContract() {
  const resumeLeadDomain = new ResumeLeadDomainService(new ResumeLeadRepository());
  const companyOnboardingDomain = new CompanyOnboardingDomainService(new CompanyOnboardingRepository());
  const disabilityDomain = new DisabilityCertificationDomainService(new DisabilityCertificationRepository());
  const jobDomain = new JobPostingDomainService(new JobPostingRepository());
  const service = new AdminEntityAggregationApplicationService(
    resumeLeadDomain,
    companyOnboardingDomain,
    disabilityDomain,
    jobDomain,
    new AdminSessionService(),
  );
  const context = createRequestContext({ source: 'admin', actor: { accountId: 'admin-entity-test' }, roles: [PlatformRoleCode.PlatformAdmin], permissions: [PlatformPermissionCode.LeadRead] });

  const companyTask = await companyOnboardingDomain.submit({
    companyId: 'company-entity-1',
    adminMobile: '13800001111',
    companyName: '实体聚合企业',
    companyShortName: '聚合企业',
    unifiedSocialCreditCode: '91330100ENTITY0001',
    legalPersonName: '王五',
    companyNature: '民营企业',
    industry: '互联网/软件/信息技术',
    registeredAddress: '杭州市西湖区文三路 1 号',
    accessibilityTags: ['无障碍办公'],
    recruitmentContactName: '赵 HR',
    recruitmentContactMobile: '13800002222',
    businessLicenseFile: { fileId: 'license-entity-1', fileName: 'license.png', fileUrl: '/materials/dev/license.png' },
  });
  const draft = jobDomain.saveDraft({
    title: '实体聚合岗位',
    headcount: 2,
    experienceRequirement: '不限',
    educationRequirement: '大专',
    tags: ['客服'],
    accessibilityTags: ['无障碍办公'],
    description: '实体聚合岗位详情',
    workTime: '09:00-18:00',
    benefits: ['五险一金'],
    province: '浙江省',
    city: '杭州市',
    address: '文三路 1 号',
    latitude: 30,
    longitude: 120,
    salaryMode: 'negotiable',
    salaryRange: null,
    salaryMin: null,
    salaryMax: null,
    salaryMonths: null,
    companyId: 'company-entity-1',
    companyName: '实体聚合企业',
    accountId: 'enterprise-entity-1',
    companyAuthStatus: 'approved',
  });
  const pendingJob = jobDomain.submitForAudit(draft.jobId, {
    companyId: 'company-entity-1',
    accountId: 'enterprise-entity-1',
  });
  const linkedCertification = await disabilityDomain.submit({
    userId: 'user-demo-1',
    applicantRealName: '实体聚合求职者',
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    certificateNumber: '330106199001011234',
    materials: [{ fileName: 'cert.png', fileUrl: '/materials/dev/cert.png' }],
  });

  const disabledPeople = await service.listDisabledPersons({ page: 1, pageSize: 10 }, context);
  assert.equal(disabledPeople.items[0]?.userId, 'user-demo-1');
  assert.equal(disabledPeople.items[0]?.certificationStatus, AuditStatus.PlatformPending);
  assert.equal(disabledPeople.items[0]?.applicationCount >= 1, true);

  const disabledDetail = await service.getDisabledPerson('user-demo-1', context);
  assert.equal(disabledDetail.userId, 'user-demo-1');
  assert.equal(disabledDetail.latestCertification.auditTaskId, linkedCertification.auditTaskId);
  assert.equal(disabledDetail.applications.some((item) => item.applicationId === 'application-demo-1'), true);

  const companies = await service.listCompanies({ keyword: '实体聚合', page: 1, pageSize: 10 }, context);
  assert.equal(companies.items[0]?.companyId, 'company-entity-1');
  assert.equal(companies.items[0]?.authStatus, 'platform_pending');
  assert.equal(companies.items[0]?.jobCount, 1);

  const companyDetail = service.getCompany(companyTask.company.companyId, context);
  assert.equal(companyDetail.companyName, '实体聚合企业');
  assert.equal(companyDetail.latestAudit.auditTaskId, companyTask.auditTaskId);
  assert.equal(companyDetail.jobs[0]?.jobId, pendingJob.jobId);

  const jobs = await service.listJobs({ keyword: '实体聚合岗位', page: 1, pageSize: 10 }, context);
  assert.equal(jobs.items[0]?.jobId, pendingJob.jobId);
  assert.equal(jobs.items[0]?.status, JobStatus.PendingAudit);
  assert.equal(jobs.items[0]?.applicationCount, 0);

  const jobDetail = service.getJob(pendingJob.jobId, context);
  assert.equal(jobDetail.jobId, pendingJob.jobId);
  assert.equal(jobDetail.latestAudit.auditTaskId, pendingJob.auditTaskId);
  assert.equal(jobDetail.company.companyId, 'company-entity-1');
}

if (process.argv[1]?.endsWith('admin-entity-aggregation-contract.test.ts')) {
  void runAdminEntityAggregationContract().then(() => {
    console.log('admin entity aggregation contract passed');
  });
}
