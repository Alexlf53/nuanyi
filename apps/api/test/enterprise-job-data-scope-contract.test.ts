import assert from 'node:assert/strict';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { JobStatus } from '@nuanyi/shared-kernel';

import { EnterpriseJobPostingApplicationService } from '../src/modules/apps/enterprise/jobs/job-posting.application-service';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';

const headers = (companyId: string) => ({ companyId, accountId: `enterprise-${companyId}` });

async function run() {
  const repository = new JobPostingRepository();
  const job = repository.save({
    title: '企业范围职位',
    headcount: 1,
    experienceRequirement: '不限',
    educationRequirement: '大专',
    tags: [],
    accessibilityTags: [],
    description: '用于验证企业职位数据范围。',
    workTime: '周一至周五',
    benefits: [],
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '企业范围路 1 号',
    latitude: 30,
    longitude: 120,
    salaryMode: 'range',
    salaryRange: { min: 5000, max: 8000, months: 12 },
    salaryMin: 5000,
    salaryMax: 8000,
    salaryMonths: 12,
    companyId: 'company-job-scope-a',
    companyName: '企业 A',
    publisherAccountId: 'enterprise-company-job-scope-a',
    status: JobStatus.Draft,
    rejectReason: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    latestUpdatedAt: new Date().toISOString(),
  });
  const service = new EnterpriseJobPostingApplicationService(
    new JobPostingDomainService(repository),
    new EnterpriseSessionService(),
  );

  await assert.rejects(
    async () => service.get(job.jobId, headers('company-job-scope-b')),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );

  await assert.rejects(
    async () => service.submit(job.jobId, headers('company-job-scope-b')),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );

  await assert.rejects(
    async () => service.get('missing-job', headers('company-job-scope-b')),
    (error) => {
      assert.equal(error instanceof NotFoundException, true);
      return true;
    },
  );
}

void run().then(() => console.log('enterprise job data scope contract passed'));
