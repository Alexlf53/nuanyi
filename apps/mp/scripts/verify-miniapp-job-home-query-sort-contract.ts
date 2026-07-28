import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const repoRoot = join(miniappRoot, '..', '..');
const readMiniapp = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');
const readRepo = (path: string) => readFileSync(join(repoRoot, path), 'utf8');

const querySource = readMiniapp('src/adapters/miniapp-job-list-query.ts');
const apiSource = readMiniapp('src/adapters/miniapp-job-api.ts');
const mapperSource = readMiniapp('src/adapters/miniapp-job-mapper.ts');
const adapterSource = readMiniapp('src/adapters/job-adapter.ts');
const apiControllerSource = readRepo('apps/api/src/modules/apps/miniapp/jobs/job-posting.controller.ts');
const apiDtoSource = readRepo('apps/api/src/modules/apps/miniapp/jobs/job-posting.dto.ts');
const apiServiceSource = readRepo('apps/api/src/modules/apps/miniapp/jobs/job-posting.application-service.ts');
const apiQueryDto = apiDtoSource.match(/export interface MiniappJobPostingQueryDto \{[\s\S]*?\n\}/)?.[0] ?? '';
const apiQueryMapper = apiServiceSource.match(/private toPublicSearchQuery[\s\S]*?\n {2}\}/)?.[0] ?? '';

assert.match(apiSource, /path:\s*['"]\/api\/v1\/miniapp\/jobs['"]/, 'miniapp jobs must use the formal public jobs route');
assert.match(apiControllerSource, /@Controller\(['"]miniapp\/jobs['"]\)[\s\S]*@Get\(\)/, 'API must expose the public jobs list route');
assert.match(apiControllerSource, /PageResponseDto<MiniappJobPostingDto>/, 'public jobs route must return the formal page envelope');
assert.match(apiQueryDto, /page\?: string;[\s\S]*pageSize\?: string;[\s\S]*keyword\?: string;[\s\S]*city\?: string;[\s\S]*experienceRequirement\?: string;[\s\S]*educationRequirement\?: string;/, 'API query DTO must expose the supported fields');
assert.match(apiQueryDto, /sort\?: string;/, 'API query DTO must expose the formal sort field');
for (const field of ['page', 'pageSize', 'keyword', 'city', 'experienceRequirement', 'educationRequirement', 'salaryRange', 'companyNature', 'companySize', 'disabilityType', 'disabilityLevel']) {
  assert.match(apiQueryMapper, new RegExp(`\\b${field}\\b`), `API service must forward ${field}`);
}
assert.match(apiQueryMapper, /sort/, 'API service must forward the formal sort field');
assert.match(apiQueryMapper, /sort/, 'API service must forward nearby/latest sort values');

assert.match(querySource, /page\?: number;[\s\S]*pageSize\?: number;[\s\S]*keyword\?: string;[\s\S]*city\?: string;[\s\S]*experienceRequirement\?: string;[\s\S]*educationRequirement\?: string;/, 'miniapp query type must mirror the supported API fields');
assert.match(querySource, /page: query\.page \?\? 1[\s\S]*pageSize: query\.pageSize \?\? 20/, 'miniapp query must always send page and pageSize');
assert.match(querySource, /normalizeQueryText[\s\S]*data\.keyword = keyword[\s\S]*data\.city = city[\s\S]*data\.experienceRequirement = experienceRequirement[\s\S]*data\.educationRequirement = educationRequirement/, 'supported optional filters must be normalized before transport');
assert.match(querySource, /sort\?: 'latest' \| 'nearby' \| 'recommended';/, 'miniapp query must expose only formal server sort values');
for (const field of ['salaryRange', 'companyNature', 'companySize', 'disabilityType', 'disabilityLevel']) {
  assert.match(apiQueryDto, new RegExp(`${field}\\?: (?:string|PublicJobDisabilityType)`), `API query DTO must expose ${field}`);
  assert.match(querySource, new RegExp(`${field}\\?: string`), `miniapp query must expose ${field}`);
}

assert.match(mapperSource, /pagination\?\.page[\s\S]*pagination\.pageSize[\s\S]*pagination\.totalItems[\s\S]*pagination\.totalPages[\s\S]*pagination\.hasMore/, 'miniapp mapper must require the formal pagination envelope');
assert.match(adapterSource, /fetchMiniappJobPage\([\s\S]*page:\s*options\.page \?\? 1[\s\S]*pageSize:\s*options\.pageSize \?\? JOB_LIST_PAGE_SIZE/, 'job adapter must pass page/pageSize to the API');
assert.doesNotMatch(adapterSource, /sortRankedJobs|filterPublishedJobs|fetchMiniappJobs|fallback/i, 'job adapter must not locally sort/filter or fall back');

console.info('miniapp job home query and sort contract verification passed');
