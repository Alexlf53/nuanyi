import assert from 'node:assert/strict';

import { JobStatus } from '@nuanyi/shared-kernel';
import {
  seedDefaultDevAcceptanceData,
  shouldSeedDefaultDevAcceptanceData,
} from '../src/modules/dev/default-dev-acceptance-seed';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { JobPostingRepository } from '../src/modules/domain/jobs/job-posting.repository';
import { readWorkspaceFile } from './support/resume-lead-test-support';

const companyOnboarding = new CompanyOnboardingDomainService(new CompanyOnboardingRepository());
const jobs = new JobPostingDomainService(new JobPostingRepository());

seedDefaultDevAcceptanceData({ companyOnboarding, jobs });

const currentCompany = companyOnboarding.getLatestByCompanyId('company-1');
assert.equal(currentCompany?.authStatus, 'approved');
assert.equal(currentCompany.company.companyName, '暖益科技有限公司');

const enterpriseJobs = jobs.listByCompany('company-1');
assert.equal(enterpriseJobs.length, 1);
assert.equal(enterpriseJobs[0]?.title, '产品经理');
assert.equal(enterpriseJobs[0]?.status, JobStatus.Published);

const miniappJobs = jobs.listPublished();
assert.equal(miniappJobs.length, 1);
assert.equal(miniappJobs[0]?.jobId, enterpriseJobs[0]?.jobId);
assert.equal(miniappJobs[0]?.title, '产品经理');

seedDefaultDevAcceptanceData({ companyOnboarding, jobs });
assert.equal(jobs.listByCompany('company-1').length, 1);
assert.equal(companyOnboarding.list().length, 1);

assert.equal(shouldSeedDefaultDevAcceptanceData({}), true);
assert.equal(shouldSeedDefaultDevAcceptanceData({ NUNYI_API_DISABLE_DEFAULT_DEV_SEED: '1' }), false);

const seedServiceSource = readWorkspaceFile('apps/api/src/modules/dev/default-dev-acceptance-seed.ts');
const appModuleSource = readWorkspaceFile('apps/api/src/app.module.ts');

for (const injectionToken of [
  '@Inject(AppConfigService)',
  '@Inject(CompanyOnboardingDomainService)',
  '@Inject(JobPostingDomainService)',
]) {
  assert.equal(
    seedServiceSource.includes(injectionToken),
    true,
    `Default dev acceptance seed service must use explicit Nest injection token ${injectionToken}`,
  );
}
assert.equal(
  appModuleSource.includes('CompanyOnboardingDomainModule') && appModuleSource.includes('JobsDomainModule'),
  true,
  'AppModule must directly import seed service domain dependencies for Nest bootstrap',
);
assert.equal(
  seedServiceSource.includes('NUNYI_API_DISABLE_DEFAULT_DEV_SEED'),
  true,
  'Default dev acceptance seed must support an explicit demo reset opt-out flag',
);

console.log('default dev acceptance seed contract passed');
