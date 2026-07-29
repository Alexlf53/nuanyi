import assert from 'node:assert/strict';
import test from 'node:test';

import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingErrorCode } from '../src/modules/domain/jobs/job-posting.errors';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

const scope = { companyId: 'company-delete-status', accountId: 'account-delete-status' };

function createDraft(service: JobPostingDomainService, title: string) {
  return service.saveDraft({
    ...scope,
    companyName: '暖益科技有限公司',
    companyAuthStatus: 'approved',
    title,
    salaryMode: 'range',
    salaryMin: 5000,
    salaryMax: 8000,
    headcount: 1,
    experienceRequirement: '不限',
    educationRequirement: '大专',
    tags: [],
    accessibilityTags: [],
    description: '职位详情',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '文三路 90 号',
  });
}

test('allows deleting approved jobs waiting for publication only', () => {
  const service = new JobPostingDomainService(new JobPostingRepository());
  const approved = service.review({
    auditTaskId: service.submitForAudit(createDraft(service, '待上架职位').jobId, scope).auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-delete-status',
  });

  service.delete(approved.jobId, scope);
  assert.throws(() => service.getById(approved.jobId), { code: JobPostingErrorCode.JobNotFound });

  const pending = service.submitForAudit(createDraft(service, '待审核职位').jobId, scope);
  assert.throws(
    () => service.delete(pending.jobId, scope),
    { code: JobPostingErrorCode.InvalidTransition },
  );

  const published = service.publish(service.review({
    auditTaskId: service.submitForAudit(createDraft(service, '已上架职位').jobId, scope).auditTaskId ?? '',
    result: 'approved',
    reviewerId: 'admin-delete-status',
  }).jobId, scope);
  assert.throws(
    () => service.delete(published.jobId, scope),
    { code: JobPostingErrorCode.InvalidTransition },
  );
});
