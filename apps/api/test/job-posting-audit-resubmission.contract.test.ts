import assert from 'node:assert/strict';
import { JobStatus } from '@nuanyi/shared-kernel';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

const companyId = 'audit-resubmission-company';
const accountId = 'audit-resubmission-account';
const service = new JobPostingDomainService(new JobPostingRepository());

const draft = service.saveDraft({
  companyId,
  companyName: '审核重提真实公司全称',
  accountId,
  companyAuthStatus: 'approved',
  title: '审核重提职位',
  salaryMode: 'range',
  salaryRange: { min: 5000, max: 8000, months: 12 },
  headcount: 1,
  experienceRequirement: '不限',
  educationRequirement: '不限',
  description: '审核重提领域合同职位描述',
  province: '浙江省',
  city: '杭州市',
  address: '西湖区暖益路 1 号',
  latitude: 30.2,
  longitude: 120.1,
});
const firstPending = service.submitForAudit(draft.jobId, { companyId, accountId });
const rejected = service.review({
  auditTaskId: firstPending.auditTaskId!,
  result: 'rejected',
  rejectReason: '补充职位职责',
  reviewerId: 'platform-reviewer',
});
const resubmitted = service.submitForAudit(rejected.jobId, { companyId, accountId });

assert.equal(resubmitted.auditTaskId, firstPending.auditTaskId);
const tasks = service.listAuditTasks({ status: JobStatus.PendingAudit }).items.filter((item) => item.jobId === draft.jobId);
assert.equal(tasks.length, 1);
assert.equal(tasks[0]?.companyName, '审核重提真实公司全称');
assert.equal(tasks[0]?.status, JobStatus.PendingAudit);
const logs = service.getLogs(firstPending.auditTaskId!, { page: 1, pageSize: 10 });
assert.deepEqual(logs.logs.map((item) => item.operation), ['企业提交职位审核', '平台审核驳回', '企业提交职位审核']);

console.log('job posting audit resubmission contract passed');
