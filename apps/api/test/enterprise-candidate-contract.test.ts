import assert from 'node:assert/strict';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { EnterpriseCandidateApplicationService } from '../src/modules/apps/enterprise/candidates/candidate.application-service';
import { EnterpriseCandidateController } from '../src/modules/apps/enterprise/candidates/candidate.controller';
import { createDomain } from './support/resume-lead-test-support';

async function runEnterpriseCandidateContract() {
  const controller = new EnterpriseCandidateController(
    new EnterpriseCandidateApplicationService(createDomain()),
  );

  const list = await controller.list('company-demo-1', 'enterprise-account-1', { keyword: '林小暖' });
  assert.equal(list.success, true);
  const candidate = list.data.items.find((item) => item.candidateId === 'user-demo-1');
  assert.equal(candidate?.candidateName, '林小暖');
  assert.equal(candidate?.maskedMobile, '138****5678');
  assert.equal(candidate?.expectedPosition, '客服专员');
  assert.equal(candidate?.expectedCity, '杭州市');
  assert.equal(JSON.stringify(candidate).includes('13812345678'), false);

  const otherCompanyList = await controller.list('company-other', 'enterprise-account-2', { keyword: '林小暖' });
  assert.equal(otherCompanyList.success, true);
  assert.deepEqual(otherCompanyList.data.items, []);

  const detail = await controller.get('user-demo-1', 'company-demo-1', 'enterprise-account-1');
  assert.equal(detail.data.candidateId, 'user-demo-1');
  assert.equal(detail.data.mobile, '13812345678');
  assert.equal(detail.data.highestEducation, '大专');
  assert.equal(detail.data.workYears, '3-5年');
  assert.equal(Array.isArray(detail.data.skills), true);
  assert.equal(Array.isArray(detail.data.educationSummary), true);
  assert.equal(Array.isArray(detail.data.workSummary), true);
  assert.equal(detail.data.attachmentResumeUrl, '/materials/dev/user-demo-1/demo.pdf');

  assert.throws(
    () => controller.get('user-demo-1', 'company-other', 'enterprise-account-2'),
    ForbiddenException,
  );
  assert.throws(
    () => controller.get('missing-candidate', 'company-demo-1', 'enterprise-account-1'),
    NotFoundException,
  );
}

void runEnterpriseCandidateContract().then(() => {
  console.log('enterprise candidate contract passed');
});
