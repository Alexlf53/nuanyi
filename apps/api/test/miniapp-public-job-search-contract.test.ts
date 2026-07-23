import assert from 'node:assert/strict';
import { BadRequestException } from '@nestjs/common';
import { JobStatus } from '@nuanyi/shared-kernel';

import { MiniappJobPostingApplicationService } from '../src/modules/apps/miniapp/jobs/job-posting.application-service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { MiniappJobRecommendationProfileDomainService } from '../src/modules/domain/applications/miniapp-job-recommendation-profile.domain-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRecord } from '../src/modules/domain/jobs/job-posting.contracts';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

function createPublishedJob(input: Partial<JobPostingRecord> = {}): Omit<JobPostingRecord, 'jobId' | 'jobGroupId'> {
  return {
    title: '暖益数据标注员',
    companyId: 'company-search-hangzhou',
    companyName: '杭州暖益科技',
    companyNature: '私营',
    companySize: '100-500人',
    publisherAccountId: 'enterprise-search-admin',
    salaryMode: 'range',
    salaryRange: { min: 5000, max: 7000, months: 12 },
    salaryMin: 5000,
    salaryMax: 7000,
    salaryMonths: 12,
    headcount: 2,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    tags: [],
    accessibilityTags: [],
    benefits: [],
    description: '公开职位搜索合同数据',
    province: '浙江省',
    city: '杭州市',
    address: '暖益路 1 号',
    latitude: 30.2,
    longitude: 120.1,
    coordinateSystem: 'BD-09',
    status: JobStatus.Published,
    createdAt: '2026-07-20T00:00:00.000Z',
    updatedAt: '2026-07-20T00:00:00.000Z',
    latestUpdatedAt: '2026-07-20T00:00:00.000Z',
    publishedAt: '2026-07-20T00:00:00.000Z',
    ...input,
  };
}

function createMiniappService(
  domain: JobPostingDomainService,
  resumeLeadDomainService: Pick<ResumeLeadDomainService, 'getCurrentAddress'> = new ResumeLeadDomainService(),
  recommendationProfileDomainService: Pick<MiniappJobRecommendationProfileDomainService, 'getCurrent'> = {
    async getCurrent() {
      return null;
    },
  },
) {
  return new MiniappJobPostingApplicationService(
    domain,
    resumeLeadDomainService as ResumeLeadDomainService,
    recommendationProfileDomainService as MiniappJobRecommendationProfileDomainService,
    new MiniappSessionService(),
  );
}

async function main() {
  const repository = new JobPostingRepository();
  repository.save(createPublishedJob({
    title: '杭州无障碍数据标注员 A',
    publishedAt: '2026-07-20T10:00:00.000Z',
    latestUpdatedAt: '2026-07-20T10:00:00.000Z',
  }));
  repository.save(createPublishedJob({
    title: '杭州无障碍数据标注员 B',
    publishedAt: '2026-07-20T09:00:00.000Z',
    latestUpdatedAt: '2026-07-20T12:00:00.000Z',
  }));
  repository.save(createPublishedJob({
    title: '杭州客服专员',
    experienceRequirement: '不限',
    companyNature: '国有',
    companySize: '1000人以上',
    disabilityType: '听力残疾',
    disabilityLevel: '二级',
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
  repository.save(createPublishedJob({
    title: '审核通过但未上架职位',
    status: JobStatus.Approved,
    publishedAt: '2026-07-20T11:00:00.000Z',
    latestUpdatedAt: '2026-07-20T13:00:00.000Z',
  }));
  repository.save(createPublishedJob({
    title: '缺少发布时间的已上架职位',
    publishedAt: undefined,
    latestUpdatedAt: '2026-07-20T14:00:00.000Z',
  }));

  const domain = new JobPostingDomainService(repository);
  const directDomainPage = await domain.listPublishedPage({
    sort: 'latest',
    keyword: '数据标注',
    city: '杭州市',
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    salaryRange: '5K-10K',
    companyNature: '私营',
    companySize: '100-500人',
    disabilityType: '肢体残疾',
    disabilityLevel: '3级及以下',
    page: 1,
    pageSize: 1,
  });
  assert.deepEqual(directDomainPage?.items.map((item) => item.title), ['杭州无障碍数据标注员 A']);
  assert.equal(directDomainPage?.total, 2);

  const service = createMiniappService(domain);
  const firstPage = await service.list({
    sort: 'latest',
    keyword: '数据标注',
    city: '杭州市',
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    salaryRange: '5K-10K',
    companyNature: '私营',
    companySize: '100-500人',
    disabilityType: '肢体残疾',
    disabilityLevel: '3级及以下',
    page: '1',
    pageSize: '1',
  });
  assert.equal(firstPage.items.length, 1);
  assert.equal(firstPage.items[0].title, '杭州无障碍数据标注员 A');
  assert.deepEqual(firstPage.pagination, {
    page: 1,
    pageSize: 1,
    totalItems: 2,
    totalPages: 2,
  });

  const secondPage = await service.list({ sort: 'latest', page: '2', pageSize: '1' });
  assert.equal(secondPage.items.length, 1);
  assert.equal(secondPage.items[0].title, '杭州无障碍数据标注员 B');
  assert.equal(secondPage.pagination.totalItems, 4);
  assert.equal(secondPage.pagination.totalPages, 4);

  const cityPage = await service.list({ sort: 'latest', city: '杭州市', page: '3', pageSize: '1' });
  assert.equal(cityPage.items.length, 1);
  assert.equal(cityPage.items[0].title, '杭州客服专员');
  assert.equal(cityPage.pagination.totalItems, 3);
  assert.equal(cityPage.pagination.totalPages, 3);

  const emptyPage = await service.list({ sort: 'latest', city: '杭州市', page: '4', pageSize: '1' });
  assert.deepEqual(emptyPage.items, []);
  assert.equal(emptyPage.pagination.totalItems, 3);
  assert.equal(emptyPage.pagination.totalPages, 3);

  assert.equal(
    (await service.list({ sort: 'latest', page: '1', pageSize: '20' })).items.some((item) => item.title === '审核通过但未上架职位'),
    false,
  );
  assert.equal(
    (await service.list({ sort: 'latest', page: '1', pageSize: '20' })).items.some((item) => item.title === '缺少发布时间的已上架职位'),
    false,
  );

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
  await assert.rejects(
    () => service.list({ sort: 'recommended' }),
    (error: unknown) =>
      error instanceof Error &&
      'getStatus' in error &&
      typeof error.getStatus === 'function' &&
      error.getStatus() === 401,
  );

  const recommendedPage = await service.list(
    { sort: 'recommended', page: '1', pageSize: '2' },
    createRequestContext({
      source: 'miniapp',
      actor: { actorId: 'miniapp-user-recommended', actorType: 'miniapp_user', userId: 'miniapp-user-recommended' },
    }),
  );
  assert.deepEqual(recommendedPage.items.map((item) => item.title), ['杭州无障碍数据标注员 A', '杭州无障碍数据标注员 B']);

  const nearbyRepository = new JobPostingRepository();
  nearbyRepository.save(createPublishedJob({
    title: '高纬度纬向更近岗位',
    city: '哈尔滨市',
    latitude: 60,
    longitude: 0.8,
    publishedAt: '2026-07-20T10:00:00.000Z',
    latestUpdatedAt: '2026-07-20T10:00:00.000Z',
  }));
  nearbyRepository.save(createPublishedJob({
    title: '高纬度经向更远岗位',
    city: '哈尔滨市',
    latitude: 60.5,
    longitude: 0,
    publishedAt: '2026-07-20T10:00:00.000Z',
    latestUpdatedAt: '2026-07-20T10:00:00.000Z',
  }));
  nearbyRepository.save(createPublishedJob({
    title: '越界坐标岗位',
    city: '哈尔滨市',
    latitude: 95,
    longitude: 0,
    publishedAt: '2026-07-20T10:00:00.000Z',
    latestUpdatedAt: '2026-07-20T10:00:00.000Z',
  }));

  const nearbyService = createMiniappService(
    new JobPostingDomainService(nearbyRepository),
    {
      async getCurrentAddress() {
        return {
          address: '黑龙江省哈尔滨市测试地址',
          longitude: 0,
          latitude: 60,
          coordinateSystem: 'BD-09' as const,
        };
      },
    },
  );
  const nearbyPage = await nearbyService.list(
    { sort: 'nearby', city: '哈尔滨市', page: '1', pageSize: '20' },
    createRequestContext({
      source: 'miniapp',
      actor: { actorId: 'miniapp-user-nearby', actorType: 'miniapp_user', userId: 'miniapp-user-nearby' },
    }),
  );
  assert.deepEqual(nearbyPage.items.map((item) => item.title), ['高纬度纬向更近岗位', '高纬度经向更远岗位']);
  assert.equal(nearbyPage.items.some((item) => item.title === '越界坐标岗位'), false);
  assert.equal(nearbyPage.pagination.totalItems, 2);
}

void main().then(() => console.log('miniapp public job search contract passed'));
