import assert from 'node:assert/strict';
import { AdminApplicationLeadApplicationService } from '../src/modules/apps/admin/application-leads/application-lead.application-service';
import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { MiniappResumeApplicationService } from '../src/modules/apps/miniapp/resume/resume.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';

function createDomain() {
  return new ResumeLeadDomainService(new ResumeLeadRepository());
}

function runMiniappResumeContract() {
  const service = new MiniappResumeApplicationService(createDomain());

  const current = service.getCurrent({ userId: 'user-demo-1' });
  assert.equal(current.resumeId, 'resume-demo-1');
  assert.equal(current.basicInfo.name, '林小暖');
  assert.equal(current.basicInfo.mobile, '13812345678');
  assert.equal(current.disabilityInfo.disabilityCertificateNumber, undefined);
  assert.deepEqual(current.missingRequiredFields, ['workExperienceOrEducation']);
  assert.equal(current.attachments[0]?.storageUrl, undefined);

  const updated = service.saveCurrent(
    { userId: 'user-demo-1' },
    {
      basicInfo: { name: '林小暖', mobile: '13812345678' },
      jobExpectations: [
        {
          expectationId: 'expectation-updated',
          title: '客服',
          cities: ['杭州市'],
        },
      ],
      educationExperiences: [
        {
          school: '杭州职业技术学院',
          degree: '大专',
          major: '电子商务',
        },
      ],
    },
  );

  assert.equal(updated.completenessScore, 100);
  assert.deepEqual(updated.missingRequiredFields, []);
}

function runEnterpriseApplicationsContract() {
  const domain = createDomain();
  const service = new EnterpriseApplicationApplicationService(domain);

  assert.throws(() => service.list({ companyId: '', accountId: 'enterprise-account-1' }, {}), /Enterprise scope is required/);

  const list = service.list({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, { page: 1, pageSize: 10 });
  assert.equal(list.items.length, 1);
  assert.equal(list.pagination.totalItems, 1);
  assert.equal(list.items[0]?.applicationId, 'application-demo-1');
  assert.equal(list.items[0]?.job.title, '客服专员');
  assert.equal(list.items[0]?.resumeSummary.mobileMasked, '138****5678');
  assert.equal(JSON.stringify(list.items[0]).includes('13812345678'), false);
  assert.equal(JSON.stringify(list.items[0]).includes('330106199001011234'), false);

  const detail = service.getDetail(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
  );
  assert.equal(detail.resumeSnapshot.basicInfo.mobileMasked, '138****5678');
  assert.equal(detail.resumeSnapshot.basicInfo.mobile, undefined);
  assert.equal(detail.resumeSnapshot.disabilityInfo.disabilityCertificateNumber, undefined);
  assert.equal(detail.statusHistory.length >= 1, true);

  assert.throws(
    () => service.getDetail({ companyId: 'company-other', accountId: 'enterprise-account-2' }, 'application-demo-1'),
    /Application not found/,
  );
}

function runAdminApplicationLeadsContract() {
  const domain = createDomain();
  const service = new AdminApplicationLeadApplicationService(domain);

  assert.throws(() => service.list({ accountId: '' }, {}), /Admin scope is required/);

  const list = service.list({ accountId: 'admin-demo-1' }, { page: 1, pageSize: 10 });
  assert.equal(list.items.length, 1);
  assert.equal(list.items[0]?.leadId, 'lead-demo-1');
  assert.equal(list.items[0]?.applicationStatus, 'submitted');
  assert.equal(list.items[0]?.leadStatus, 'new');
  assert.equal(list.items[0]?.job.title, '客服专员');
  assert.equal(list.items[0]?.company.companyName, '暖益科技有限公司');
  assert.equal(list.items[0]?.candidate.mobileMasked, '138****5678');
  assert.equal(typeof list.items[0]?.latestUpdatedAt, 'string');

  const detail = service.getDetail({ accountId: 'admin-demo-1' }, 'lead-demo-1');
  assert.equal(detail.leadId, 'lead-demo-1');
  assert.equal(detail.resumeSummary.name, '林小暖');
  assert.equal(detail.followRecords.length, 0);
  assert.equal(detail.statusHistory[0]?.toStatus, 'submitted');
  assert.equal(JSON.stringify(detail).includes('13812345678'), false);
  assert.equal(JSON.stringify(detail).includes('330106199001011234'), false);
}

runMiniappResumeContract();
runEnterpriseApplicationsContract();
runAdminApplicationLeadsContract();

console.log('resume lead api contract regression passed');
