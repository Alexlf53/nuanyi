import assert from 'node:assert/strict';
import { JobStatus } from '@nuanyi/shared-kernel';

import { MiniappJobPostingApplicationService } from '../src/modules/apps/miniapp/jobs/job-posting.application-service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { MiniappJobRecommendationProfileDomainService } from '../src/modules/domain/applications/miniapp-job-recommendation-profile.domain-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';

async function main() {
  const repository = new JobPostingRepository();
  const job = repository.save({
    title: '距离合同职位',
    companyId: 'company-distance',
    companyName: '暖益科技',
    companyNature: '私营',
    companySize: '100-500人',
    publisherAccountId: 'enterprise-distance',
    salaryMode: 'range',
    salaryRange: { min: 5000, max: 7000, months: 12 },
    salaryMin: 5000,
    salaryMax: 7000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: '不限',
    educationRequirement: '不限',
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    tags: [],
    accessibilityTags: [],
    benefits: [],
    description: '职位详情距离合同数据',
    province: '浙江省',
    city: '杭州市',
    address: '暖益路 1 号',
    latitude: 30,
    longitude: 120.0239,
    coordinateSystem: 'BD-09',
    status: JobStatus.Published,
    createdAt: '2026-07-27T00:00:00.000Z',
    updatedAt: '2026-07-27T00:00:00.000Z',
    latestUpdatedAt: '2026-07-27T00:00:00.000Z',
    publishedAt: '2026-07-27T00:00:00.000Z',
  });

  const service = new MiniappJobPostingApplicationService(
    new JobPostingDomainService(repository),
    {
      async getCurrentAddress() {
        return { address: '浙江省杭州市西湖区暖益街 2 号', longitude: 120, latitude: 30, coordinateSystem: 'BD-09' as const };
      },
    } as ResumeLeadDomainService,
    { async getCurrent() { return null; } } as MiniappJobRecommendationProfileDomainService,
    new MiniappSessionService(),
  );

  const anonymous = await service.get(job.jobId);
  assert.equal('distanceText' in anonymous, false);

  const requestContext = createRequestContext({
    source: 'miniapp',
    actor: { actorId: 'miniapp-user-distance', actorType: 'miniapp_user', accountId: 'miniapp-account-distance', userId: 'miniapp-user-distance' },
  });
  const authenticated = await service.get(job.jobId, requestContext);
  assert.equal(authenticated.distanceText, '2.3千米');

  const withoutAddress = new MiniappJobPostingApplicationService(
    new JobPostingDomainService(repository),
    { async getCurrentAddress() { return null; } } as ResumeLeadDomainService,
    { async getCurrent() { return null; } } as MiniappJobRecommendationProfileDomainService,
    new MiniappSessionService(),
  );
  assert.equal('distanceText' in await withoutAddress.get(job.jobId, requestContext), false);
}

void main().then(() => console.log('miniapp public job detail distance contract passed'));
