import assert from 'node:assert/strict';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { EnterpriseCandidateApplicationService } from '../src/modules/apps/enterprise/candidates/candidate.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { createDomain, RecordingReadRepository } from './support/resume-lead-test-support';

async function runEnterpriseCandidateContract() {
  const service = new EnterpriseCandidateApplicationService(createDomain());

  const firstPage = await service.list({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, { page: 1, pageSize: 1 });
  assert.equal(firstPage.items.length, 1);
  assert.deepEqual(firstPage.pagination, { page: 1, pageSize: 1, totalItems: 3, totalPages: 3 });

  const secondPage = await service.list({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, { page: 2, pageSize: 1 });
  assert.equal(secondPage.items.length, 1);
  assert.notEqual(secondPage.items[0]?.candidateId, firstPage.items[0]?.candidateId);
  assert.deepEqual(secondPage.pagination, { page: 2, pageSize: 1, totalItems: 3, totalPages: 3 });

  const emptyPage = await service.list({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, { page: 4, pageSize: 1 });
  assert.deepEqual(emptyPage.items, []);
  assert.deepEqual(emptyPage.pagination, { page: 4, pageSize: 1, totalItems: 3, totalPages: 3 });

  const keywordPage = await service.list({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, {
    keyword: '林小暖',
    page: 2,
    pageSize: 1,
  });
  assert.deepEqual(keywordPage.items.map((item) => item.candidateId), ['user-demo-1']);
  assert.deepEqual(keywordPage.pagination, { page: 2, pageSize: 1, totalItems: 2, totalPages: 2 });

  const invalidPage = await service.list({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, { page: 'invalid', pageSize: 0 });
  assert.deepEqual(invalidPage.pagination, { page: 1, pageSize: 20, totalItems: 3, totalPages: 1 });

  const list = await service.list({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, { keyword: '林小暖' });
  const candidate = list.items.find((item) => item.candidateId === 'user-demo-1');
  assert.equal(candidate?.candidateName, '林小暖');
  assert.equal(candidate?.maskedMobile, '138****5678');
  assert.equal(candidate?.expectedPosition, '客服专员');
  assert.equal(candidate?.expectedCity, '杭州市');
  assert.equal(JSON.stringify(candidate).includes('13812345678'), false);

  const otherCompanyList = await service.list({ companyId: 'company-other', accountId: 'enterprise-account-2' }, { page: 1, pageSize: 1 });
  assert.deepEqual(otherCompanyList.items, []);
  assert.deepEqual(otherCompanyList.pagination, { page: 1, pageSize: 1, totalItems: 0, totalPages: 0 });

  const detail = await service.getDetail({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, 'user-demo-1');
  assert.equal(detail.candidateId, 'user-demo-1');
  assert.equal(detail.mobile, '13812345678');
  assert.equal(detail.highestEducation, '大专');
  assert.equal(detail.workYears, '3-5年');
  assert.equal(Array.isArray(detail.skills), true);
  assert.equal(Array.isArray(detail.educationSummary), true);
  assert.equal(Array.isArray(detail.workSummary), true);
  assert.equal(detail.attachmentResumeUrl, '/api/v1/materials/attachment-demo-1/enterprise');

  await assert.rejects(
    service.getDetail({ companyId: 'company-other', accountId: 'enterprise-account-2' }, 'user-demo-1'),
    ForbiddenException,
  );
  await assert.rejects(
    service.getDetail({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, 'missing-candidate'),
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
  const readService = new EnterpriseCandidateApplicationService(
    new ResumeLeadDomainService(new ResumeLeadRepository(), readRepository),
  );
  const readPage = await readService.list({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, { page: 1, pageSize: 1 });
  assert.equal(readPage.items[0]?.candidateId, application.userId);
  assert.equal(readRepository.calls.includes('listEnterpriseCandidateReadPage:company-demo-1'), true);
}

void runEnterpriseCandidateContract().then(() => {
  console.log('enterprise candidate contract passed');
});
