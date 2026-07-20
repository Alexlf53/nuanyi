import assert from 'node:assert/strict';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { EnterpriseCandidateApplicationService } from '../src/modules/apps/enterprise/candidates/candidate.application-service';
import { EnterpriseCandidateController } from '../src/modules/apps/enterprise/candidates/candidate.controller';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { createDomain, RecordingReadRepository } from './support/resume-lead-test-support';

async function runEnterpriseCandidateContract() {
  const controller = new EnterpriseCandidateController(
    new EnterpriseCandidateApplicationService(createDomain()),
  );

  const firstPage = await controller.list('company-demo-1', 'enterprise-account-1', { page: 1, pageSize: 1 });
  assert.equal(firstPage.success, true);
  assert.equal(firstPage.data.items.length, 1);
  assert.deepEqual(firstPage.data.pagination, { page: 1, pageSize: 1, totalItems: 3, totalPages: 3 });

  const secondPage = await controller.list('company-demo-1', 'enterprise-account-1', { page: 2, pageSize: 1 });
  assert.equal(secondPage.data.items.length, 1);
  assert.notEqual(secondPage.data.items[0]?.candidateId, firstPage.data.items[0]?.candidateId);
  assert.deepEqual(secondPage.data.pagination, { page: 2, pageSize: 1, totalItems: 3, totalPages: 3 });

  const emptyPage = await controller.list('company-demo-1', 'enterprise-account-1', { page: 4, pageSize: 1 });
  assert.deepEqual(emptyPage.data.items, []);
  assert.deepEqual(emptyPage.data.pagination, { page: 4, pageSize: 1, totalItems: 3, totalPages: 3 });

  const keywordPage = await controller.list('company-demo-1', 'enterprise-account-1', {
    keyword: '林小暖',
    page: 2,
    pageSize: 1,
  });
  assert.deepEqual(keywordPage.data.items.map((item) => item.candidateId), ['user-demo-1']);
  assert.deepEqual(keywordPage.data.pagination, { page: 2, pageSize: 1, totalItems: 2, totalPages: 2 });

  const invalidPage = await controller.list('company-demo-1', 'enterprise-account-1', { page: 'invalid', pageSize: 0 });
  assert.deepEqual(invalidPage.data.pagination, { page: 1, pageSize: 20, totalItems: 3, totalPages: 1 });

  const list = await controller.list('company-demo-1', 'enterprise-account-1', { keyword: '林小暖' });
  const candidate = list.data.items.find((item) => item.candidateId === 'user-demo-1');
  assert.equal(candidate?.candidateName, '林小暖');
  assert.equal(candidate?.maskedMobile, '138****5678');
  assert.equal(candidate?.expectedPosition, '客服专员');
  assert.equal(candidate?.expectedCity, '杭州市');
  assert.equal(JSON.stringify(candidate).includes('13812345678'), false);

  const otherCompanyList = await controller.list('company-other', 'enterprise-account-2', { page: 1, pageSize: 1 });
  assert.equal(otherCompanyList.success, true);
  assert.deepEqual(otherCompanyList.data.items, []);
  assert.deepEqual(otherCompanyList.data.pagination, { page: 1, pageSize: 1, totalItems: 0, totalPages: 0 });

  const detail = await controller.get('user-demo-1', 'company-demo-1', 'enterprise-account-1');
  assert.equal(detail.data.candidateId, 'user-demo-1');
  assert.equal(detail.data.mobile, '13812345678');
  assert.equal(detail.data.highestEducation, '大专');
  assert.equal(detail.data.workYears, '3-5年');
  assert.equal(Array.isArray(detail.data.skills), true);
  assert.equal(Array.isArray(detail.data.educationSummary), true);
  assert.equal(Array.isArray(detail.data.workSummary), true);
  assert.equal(detail.data.attachmentResumeUrl, '/api/v1/materials/attachment-demo-1/enterprise');

  assert.throws(
    () => controller.get('user-demo-1', 'company-other', 'enterprise-account-2'),
    ForbiddenException,
  );
  assert.throws(
    () => controller.get('missing-candidate', 'company-demo-1', 'enterprise-account-1'),
    NotFoundException,
  );

  const readSeedDomain = createDomain();
  const { application, interview } = await readSeedDomain.inviteEnterpriseApplicationInterview(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
    { interviewTime: '2026-07-04T10:00:00.000Z', interviewMethod: 'online' },
  );
  const lead = readSeedDomain.getAdminLead({ accountId: 'admin-demo-1' }, 'lead-demo-1').lead;
  const readRepository = new RecordingReadRepository({
    application,
    interviewModel: { application, interview },
    leadModel: { application, lead },
  });
  const readController = new EnterpriseCandidateController(
    new EnterpriseCandidateApplicationService(new ResumeLeadDomainService(new ResumeLeadRepository(), readRepository)),
  );
  const readPage = await readController.list('company-demo-1', 'enterprise-account-1', { page: 1, pageSize: 1 });
  assert.equal(readPage.data.items[0]?.candidateId, application.userId);
  assert.equal(readRepository.calls.includes('listEnterpriseCandidateReadPage:company-demo-1'), true);
}

void runEnterpriseCandidateContract().then(() => {
  console.log('enterprise candidate contract passed');
});
