import assert from 'node:assert/strict';
import { BadRequestException } from '@nestjs/common';
import { JobStatus } from '@nuanyi/shared-kernel';

import { MiniappJobPostingApplicationService } from '../src/modules/apps/miniapp/jobs/job-posting.application-service';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRecord } from '../src/modules/domain/jobs/job-posting.contracts';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

function createPublishedJob(input: Partial<JobPostingRecord> = {}): Omit<JobPostingRecord, 'jobId' | 'jobGroupId'> {
  return {
    title: '暖益数据标注员',
    companyId: 'company-search-hangzhou',
    companyName: '杭州暖益科技',
    publisherAccountId: 'enterprise-search-admin',
    salaryMode: 'range',
    salaryRange: { min: 5000, max: 7000, months: 12 },
    salaryMin: 5000,
    salaryMax: 7000,
    salaryMonths: 12,
    headcount: 2,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    tags: [],
    accessibilityTags: [],
    benefits: [],
    description: '公开职位搜索合同数据',
    province: '浙江省',
    city: '杭州市',
    address: '暖益路 1 号',
    latitude: 30.2,
    longitude: 120.1,
    status: JobStatus.Published,
    createdAt: '2026-07-20T00:00:00.000Z',
    updatedAt: '2026-07-20T00:00:00.000Z',
    latestUpdatedAt: '2026-07-20T00:00:00.000Z',
    publishedAt: '2026-07-20T00:00:00.000Z',
    ...input,
  };
}

async function main() {
  const repository = new JobPostingRepository();
  repository.save(createPublishedJob({
    title: '杭州无障碍数据标注员',
    publishedAt: '2026-07-20T10:00:00.000Z',
    latestUpdatedAt: '2026-07-20T10:00:00.000Z',
  }));
  repository.save(createPublishedJob({
    title: '杭州客服专员',
    experienceRequirement: '不限',
    publishedAt: '2026-07-20T09:00:00.000Z',
    latestUpdatedAt: '2026-07-20T09:00:00.000Z',
  }));
  repository.save(createPublishedJob({
    title: '上海无障碍数据标注员',
    companyId: 'company-search-shanghai',
    companyName: '上海暖益科技',
    city: '上海市',
    publishedAt: '2026-07-20T08:00:00.000Z',
    latestUpdatedAt: '2026-07-20T08:00:00.000Z',
  }));
  repository.save(createPublishedJob({
    title: '不应公开的杭州数据标注员',
    status: JobStatus.Draft,
    publishedAt: undefined,
  }));

  const domain = new JobPostingDomainService(repository);
  const directDomainPage = await domain.listPublishedPageRuntime({
    keyword: '数据标注',
    city: '杭州市',
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    page: 1,
    pageSize: 1,
  });
  assert.deepEqual(directDomainPage?.items.map((item) => item.title), ['杭州无障碍数据标注员']);
  assert.equal(directDomainPage?.total, 1);

  const service = new MiniappJobPostingApplicationService(domain);
  const firstPage = await service.list({
    keyword: '数据标注',
    city: '杭州市',
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    page: '1',
    pageSize: '1',
  });
  assert.equal(firstPage.items.length, 1);
  assert.equal(firstPage.items[0].title, '杭州无障碍数据标注员');
  assert.deepEqual(firstPage.pagination, {
    page: 1,
    pageSize: 1,
    totalItems: 1,
    totalPages: 1,
  });

  const secondPage = await service.list({ page: '2', pageSize: '1' });
  assert.equal(secondPage.items.length, 1);
  assert.equal(secondPage.items[0].title, '杭州客服专员');
  assert.equal(secondPage.pagination.totalItems, 3);
  assert.equal(secondPage.pagination.totalPages, 3);

  const emptyPage = await service.list({ city: '杭州市', page: '3', pageSize: '1' });
  assert.deepEqual(emptyPage.items, []);
  assert.equal(emptyPage.pagination.totalItems, 2);
  assert.equal(emptyPage.pagination.totalPages, 2);

  await assert.rejects(
    () => service.list({ page: '0' }),
    BadRequestException,
  );
  await assert.rejects(
    () => service.list({ pageSize: '101' }),
    BadRequestException,
  );
  await assert.rejects(
    () => service.list({ experienceRequirement: '火箭队长' }),
    BadRequestException,
  );
}

void main().then(() => console.log('miniapp public job search contract passed'));
