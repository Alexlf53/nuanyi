import assert from 'node:assert/strict';
import { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';
import { AdminWorkbenchApplicationService } from '../src/modules/apps/admin/workbench/workbench.application-service';
import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { EnterpriseWorkbenchApplicationService } from '../src/modules/apps/enterprise/workbench/workbench.application-service';
import { MiniappOverviewApplicationService } from '../src/modules/apps/miniapp/overview/overview.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import { DisabilityCertificationRepository } from '../src/modules/domain/disability-certification/disability-certification.repository';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';

async function runWorkbenchTodoSummaryContract() {
  const resumeLeadDomain = new ResumeLeadDomainService(new ResumeLeadRepository());
  const messageService = new StationMessageService(new StationMessageRepository());
  const jobDomain = new JobPostingDomainService(new JobPostingRepository());
  const companyOnboardingDomain = new CompanyOnboardingDomainService(new CompanyOnboardingRepository());
  const disabilityDomain = new DisabilityCertificationDomainService(new DisabilityCertificationRepository());

  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(
    resumeLeadDomain,
    null,
    undefined,
    messageService,
  );
  const enterpriseWorkbench = new EnterpriseWorkbenchApplicationService(resumeLeadDomain, jobDomain);
  const adminWorkbench = new AdminWorkbenchApplicationService(
    resumeLeadDomain,
    jobDomain,
    companyOnboardingDomain,
    disabilityDomain,
  );
  const miniappOverview = new MiniappOverviewApplicationService(resumeLeadDomain, messageService);

  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };
  await enterpriseApplicationService.markViewed(enterpriseScope, 'application-demo-1', { remark: '企业查看' });
  const platformApplication = await resumeLeadDomain.overrideAdminApplicationStatus(
    { accountId: 'admin-demo-1' },
    'lead-demo-1',
    {
      targetStatus: ApplicationStatus.Viewed,
      reason: '平台客服代录',
      operatorName: '平台客服',
      contactTarget: 'candidate',
    },
  );
  const invited = await enterpriseApplicationService.inviteInterview(enterpriseScope, 'application-demo-2', {
    interviewTime: new Date().toISOString(),
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/workbench',
    contactName: '王 HR',
    contactMobile: '13800000000',
    remark: '线上沟通',
  });
  await resumeLeadDomain.transitionCandidateInterview(
    { userId: 'user-demo-2' },
    invited.interview!.interviewId,
    { status: InterviewStatus.Accepted, remark: '接受面试' },
  );
  await enterpriseApplicationService.inviteInterview(enterpriseScope, platformApplication.application.applicationId, {
    interviewTime: new Date().toISOString(),
    interviewMethod: 'onsite',
    interviewLocation: '杭州暖益会议室',
  });

  await jobDomain.saveDraft({
    title: '工作台测试岗位',
    headcount: 1,
    experienceRequirement: '不限',
    educationRequirement: '不限',
    tags: [],
    accessibilityTags: [],
    description: '用于工作台职位概览',
    workTime: '09:00-18:00',
    benefits: [],
    province: '浙江省',
    city: '杭州市',
    address: '暖益路 1 号',
    latitude: 30,
    longitude: 120,
    salaryMode: 'negotiable',
    salaryRange: null,
    salaryMin: null,
    salaryMax: null,
    salaryMonths: null,
    companyId: 'company-demo-1',
    companyName: '暖益科技有限公司',
    accountId: 'enterprise-account-1',
    companyAuthStatus: 'approved',
  });

  const companyTask = await companyOnboardingDomain.submit({
    companyId: 'company-workbench-1',
    adminMobile: '13800001111',
    companyName: '工作台入驻公司',
    companyShortName: '工作台公司',
    unifiedSocialCreditCode: '91330100WORKBENCH1',
    legalPersonName: '张三',
    companyNature: '民营企业',
    industry: '互联网/软件/信息技术',
    registeredAddress: '杭州市西湖区',
    accessibilityTags: [],
    recruitmentContactName: '李四',
    recruitmentContactMobile: '13800002222',
    businessLicenseFile: { fileId: 'file-license-1', fileName: 'license.png', fileUrl: '/materials/dev/license.png' },
  });
  assert.equal(companyTask.status, 'platform_pending');
  await disabilityDomain.submit({
    userId: 'user-workbench-cert',
    applicantRealName: '工作台求职者',
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    certificateNumber: '330106199001011234',
    materials: [{ fileName: 'cert.png', fileUrl: '/materials/dev/cert.png' }],
  });

  const enterpriseSummary = await enterpriseWorkbench.getSummary(enterpriseScope);
  assert.equal(enterpriseSummary.applications.pendingCount >= 1, true);
  assert.equal(typeof enterpriseSummary.applications.submittedCount, 'number');
  assert.equal(typeof enterpriseSummary.applications.viewedCount, 'number');
  assert.equal(enterpriseSummary.interviews.pendingConfirmationCount >= 1, true);
  assert.equal(typeof enterpriseSummary.interviews.acceptedCount, 'number');
  assert.equal(typeof enterpriseSummary.interviews.rejectedCount, 'number');
  assert.equal(typeof enterpriseSummary.interviews.cancelledCount, 'number');
  assert.equal(typeof enterpriseSummary.interviews.passedCount, 'number');
  assert.equal(typeof enterpriseSummary.interviews.notPassedCount, 'number');
  assert.equal(enterpriseSummary.interviews.todayCount >= 2, true);
  assert.equal(enterpriseSummary.platformOverrideReminderCount >= 1, true);
  assert.equal(enterpriseSummary.jobs.totalCount, 1);
  assert.equal(enterpriseSummary.jobs.draftCount, 1);

  const adminSummary = await adminWorkbench.getSummary({ accountId: 'admin-demo-1' });
  assert.equal(adminSummary.audits.companyOnboardingPendingCount, 1);
  assert.equal(adminSummary.audits.disabilityCertificationPendingCount >= 1, true);
  assert.equal(adminSummary.audits.jobPostingPendingCount, 0);
  assert.equal(adminSummary.applicationLeads.totalCount >= 3, true);
  assert.equal(adminSummary.interviews.pendingConfirmationCount >= 1, true);
  assert.equal(adminSummary.abnormalStatusCount, 0);

  const miniappSummary = await miniappOverview.getOverview({ userId: 'user-demo-1' });
  assert.equal(miniappSummary.applications.totalCount, 1);
  assert.equal(miniappSummary.messages.unreadCount >= 2, true);
  assert.equal(miniappSummary.certification.realnameStatus, 'verified');
  assert.equal(miniappSummary.certification.disabilityCertificationStatus, 'approved');
  assert.equal(miniappSummary.resume.completenessScore, 80);
}

if (process.argv[1]?.endsWith('workbench-todo-summary-contract.test.ts')) {
  void runWorkbenchTodoSummaryContract().then(() => {
    console.log('workbench todo summary contract passed');
  });
}
