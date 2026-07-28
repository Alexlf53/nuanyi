import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { PublicCompanyDetailContentDto } from '@nuanyi/shared-kernel';
import { mapCompanyDetail, mergeJobEmployeeBenefits } from '../src/adapters/company-detail-adapter.ts';

const page = readFileSync(new URL('../src/subpackages/job/detail.vue', import.meta.url), 'utf8');
const adapter = readFileSync(new URL('../src/adapters/company-detail-adapter.ts', import.meta.url), 'utf8');
const jobApi = readFileSync(new URL('../src/adapters/miniapp-job-api.ts', import.meta.url), 'utf8');

assert.match(page, /员工福利/);
assert.match(page, /loadCompanyDetail/);
assert.match(page, /mergeJobEmployeeBenefits/);
assert.doesNotMatch(page, /无障碍适配/);
assert.match(adapter, /mergeJobEmployeeBenefits/);
assert.match(jobApi, /const sessionHeader = hasMiniappSession\(\) \? createMiniappSessionHeader\(\) : undefined/);
assert.match(jobApi, /auth: sessionHeader \? 'protected' : 'anonymous'/);
assert.match(jobApi, /header: sessionHeader/);

const companyDetail = mapCompanyDetail({
  companyId: 'company-1',
  address: null,
  workSchedule: null,
  benefitCodes: ['transportation_allowance', 'health_check'],
  introduction: null,
  talentDevelopment: {
    promotionCodes: ['career_path'],
    incentiveCodes: [],
    trainingCodes: [],
    moreInfo: '职业成长课程',
  },
  albumItems: [],
  staticMap: { status: 'unavailable', reason: 'COMPANY_LOCATION_MISSING' },
} satisfies PublicCompanyDetailContentDto);

assert.deepEqual(
  mergeJobEmployeeBenefits(
    ['五险一金', '交通补助'],
    companyDetail,
  ),
  ['五险一金', '交通补助', '定期体检', '完善的晋升机制', '职业成长课程'],
);

console.info('miniapp job detail employee benefits verification passed');
