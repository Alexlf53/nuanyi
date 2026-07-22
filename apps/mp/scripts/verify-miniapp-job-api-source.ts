import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const config = read('src/adapters/mp-config.ts');
const adapter = read('src/adapters/job-adapter.ts');
const fixtureIndex = read('src/adapters/mp-fixture.ts');
const api = read('src/adapters/miniapp-job-api.ts');
const query = read('src/adapters/miniapp-job-list-query.ts');
const mapper = read('src/adapters/miniapp-job-mapper.ts');
const runtimeFixture = read('src/adapters/fixtures/job-flow.fixture.ts');
const listSection = read('src/components/jobs/JobListSection.vue');
const jobCard = read('src/components/JobCard.vue');
const listPage = read('src/pages/jobs/index.vue');
const controller = read('src/pages/jobs/useJobsHomeController.ts');
const filters = read('src/components/jobs/JobHomeFilters.vue');
const detail = read('src/pages/jobs/detail.vue');
const applicationCheck = read('src/pages/applications/check.vue');
const applicationCheckComposable = read('src/composables/useApplicationCheck.ts');
const pageSources = [listPage, controller, detail, applicationCheck].join('\n');
const visibilitySources = [adapter, api, mapper, listPage, controller, filters].join('\n');

assert.match(config, /value\s*===\s*['"]mock['"]\s*\?\s*['"]mock['"]\s*:\s*['"]api['"]/, 'job source configuration must default to API');
assert.match(config, /VITE_MP_API_BASE_URL\s*\?\?\s*['"]http:\/\/127\.0\.0\.1:3001['"]/, 'preview must default to the local API base URL');
assert.equal(existsSync(join(root, 'src/adapters/fixtures/jobs.fixture.ts')), false, 'local job fixture must not remain after API is available');
assert.doesNotMatch(fixtureIndex, /jobs\.fixture/, 'fixture index must not export local job list data');
assert.doesNotMatch(adapter, /\bjobs\b|publishedJobs|isJobApiEnabled/, 'job adapter must not read fixtures or gate API reads behind a local switch');
assert.doesNotMatch(adapter, /filterPublishedJobs|publicationState\s*===\s*['"]published['"]|expectations|activeExpectation/, 'job adapter must not add page-local visibility or expectation rules');

assert.match(api, /fetchMiniappJobPage[\s\S]*path:\s*['"]\/api\/v1\/miniapp\/jobs['"][\s\S]*errorTitle:\s*['"]职位加载失败['"]/, 'job list must use the official paged API');
assert.doesNotMatch(api, /fetchMiniappJobs/, 'the removed unpaged compatibility seam must not return');
assert.match(api, /data:\s*buildMiniappJobListRequestData\(query\)/, 'job list query must stay behind the request mapper');
assert.match(query, /normalizeQueryText[\s\S]*keyword[\s\S]*data\.keyword = keyword[\s\S]*city[\s\S]*data\.city = city[\s\S]*experienceRequirement[\s\S]*educationRequirement/, 'blank optional filters must not be sent as literal values');
assert.doesNotMatch(api, /keyword:\s*query\.keyword|city:\s*query\.city|experienceRequirement:\s*query\.experienceRequirement|educationRequirement:\s*query\.educationRequirement/, 'raw optional filters must not bypass query normalization');
assert.match(api, /fetchMiniappJobDetail[\s\S]*\/api\/v1\/miniapp\/jobs\/\$\{encodeURIComponent\(jobId\)\}[\s\S]*职位详情加载失败/, 'job detail must use the official API');

assert.match(mapper, /extractPage[\s\S]*职位分页响应格式无效[\s\S]*mapMiniappJobListResponse[\s\S]*extractPage\(response\)\.items\.filter\(isPublished\)/, 'list mapper must reject malformed pages and map only API items');
assert.doesNotMatch(mapper, /itemCount|page < totalPages|list\?:|items\?:/, 'mapper must not retain local pagination inference or list compatibility');
assert.match(mapper, /mapMiniappJobDetailResponse[\s\S]*return dto && isPublished\(dto\) \? mapMiniappJob\(dto\) : undefined/, 'detail mapper must hide unavailable jobs');
assert.match(mapper, /companyDescription[\s\S]*企业说明待同步[\s\S]*statusText:\s*['"]已上架，可投递['"][\s\S]*publishedAtText/, 'mapper must provide display-ready API detail fields');

assert.match(adapter, /JOB_LIST_PAGE_SIZE\s*=\s*20[\s\S]*items:\s*result\.items/, 'adapter must preserve the API item order');
assert.doesNotMatch(adapter, /sortRankedJobs|sort\s*\(/, 'adapter must not locally reorder API pages');
assert.match(adapter, /loadJobHomePageData[\s\S]*fetchMiniappJobPage[\s\S]*page:\s*options\.page\s*\?\?\s*1[\s\S]*pageSize:\s*options\.pageSize\s*\?\?\s*JOB_LIST_PAGE_SIZE/, 'adapter must expose page/pageSize readback');
assert.doesNotMatch(adapter, /catch\s*\{[^}]*getJobHomeData\s*\(/s, 'API failure must not become a normal empty list');
assert.match(adapter, /jobDetailUnavailableRuntimeCopy[\s\S]*source:\s*['"]unavailable['"][\s\S]*actionKind:\s*['"]back['"]/, 'missing detail must have a safe unavailable state');
assert.match(adapter, /catch\s*\(error\)[\s\S]*source:\s*['"]error['"][\s\S]*actionKind:\s*['"]retry['"]/, 'detail read failure must be retryable');

assert.match(controller, /onLoad[\s\S]*refreshJobs\(\{ source: ['"]initial['"] \}\)/, 'controller must load the first page on entry');
assert.match(controller, /onShow[\s\S]*hasShownOnce[\s\S]*refreshJobs\(\{ source: ['"]show['"] \}\)/, 'controller must refresh after returning to the jobs tab');
assert.match(controller, /onPullDownRefresh[\s\S]*refreshJobs\(\{ source: ['"]pull-down['"] \}\)[\s\S]*onReachBottom[\s\S]*loadMoreJobs/, 'controller must own pull-down and reach-bottom loading');
assert.match(controller, /jobListRequestVersion[\s\S]*requestVersion !== jobListRequestVersion\.value[\s\S]*loadMoreJobs[\s\S]*isRefreshing\.value \|\| isLoadingMore\.value/, 'controller must reject stale and overlapping list responses');
assert.match(controller, /page: homeData\.value\.page \+ 1[\s\S]*pageSize: JOB_LIST_PAGE_SIZE[\s\S]*items: \[\.\.\.homeData\.value\.jobListScene\.items, \.\.\.nextPageData\.jobListScene\.items\]/, 'next API page must append rather than replace');
assert.match(controller, /loadMoreFailed\.value = true[\s\S]*更多职位加载失败[\s\S]*retryLoadMoreJobs/, 'load-more failure must remain retryable without clearing data');
assert.match(controller, /catch \(error\)[\s\S]*setRuntimeState\('error'\)/, 'initial and refresh failure must enter the formal error state');
assert.match(controller, /onPullDownRefresh[\s\S]*finally[\s\S]*uni\.stopPullDownRefresh\(\)/, 'pull-down refresh must always settle');
assert.match(listPage, /refreshFeedbackState[\s\S]*职位已更新[\s\S]*--jobs-list-top-gap:\s*8rpx[\s\S]*ny-large-text\.jobs-page/, 'job page must preserve refresh feedback and large-text layout');
assert.match(listSection, /<RuntimeState v-if="runtimeCopy"[\s\S]*<JobCard v-for="job in jobs"[\s\S]*重试加载更多职位/, 'list UI must show runtime state and accessible pagination retry');

assert.doesNotMatch(visibilitySources, /standardJob|jobCatalog|标准岗位|allowedJobCodes|visibleJobCodes/i, 'job visibility must not depend on local catalogs');
assert.doesNotMatch(listPage, /jobExpectations|求职期望|管理求职期望/, 'job home must not restore expectation controls');
assert.match(filters, /draftQuery[\s\S]*emit\('apply', \{ \.\.\.draftQuery\.value \}\)/, 'job filters must submit explicit user criteria instead of mutating a local result list');
assert.doesNotMatch(filters, /job-home-filters__search-input/, 'job home must not keep a resident search input');
assert.match(controller, /activeQuery\.value = \{ \.\.\.query \}[\s\S]*refreshJobs\(\{ source: 'query' \}\)/, 'filters must refresh the formal API page rather than locally filtering loaded jobs');
assert.doesNotMatch(runtimeFixture, /error:[\s\S]{0,160}(已上架|已发布|可投递成功|真实职位)/, 'error copy must not claim job success');

assert.match(detail, /runtimeCopy = ref<RuntimeStateCopy \| undefined>[\s\S]*runtimeActionKind[\s\S]*loadJobDetailWithState[\s\S]*handleRuntimeAction/, 'detail page must consume API unavailable/error actions');
assert.match(detail, /jobId\.value = typeof query\?\.id === ['"]string['"][\s\S]*typeof query\?\.jobId === ['"]string['"]/, 'detail must navigate by stable API id');
for (const field of ['jobDetail.title', 'jobDetail.salaryRange', 'jobDetail.companyName', 'jobDetail.workDistrict', 'jobDetail.detail', 'jobDetail.companyDescription', 'jobDetail.publishedAtText', 'jobDetail.workAddress', 'distanceCopy']) {
  assert.match(detail, new RegExp(field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `detail must render ${field} from the view model`);
}
assert.match(detail, /primaryActionText[\s\S]*查看投递条件[\s\S]*@primary="goCheck"/, 'detail must expose the formal application precheck action');
assert.match(detail, /goCheck\(\)[\s\S]*\/pages\/applications\/check\?jobId=\$\{job\.value\.id\}/, 'detail must enter the formal application precheck seam with the API job id');
assert.match(`${applicationCheck}\n${applicationCheckComposable}`, /loadApplicationCheckData\([\s\S]*precheckApplication\([\s\S]*createApplication\(/, 'application precheck and create must stay behind their official seam');
assert.doesNotMatch(detail, /立即投递|申请成功|投递成功|已提交投递/, 'detail must not claim local application success');
assert.doesNotMatch(pageSources, /uni\.request/, 'job pages must keep requests behind adapters');
assert.doesNotMatch(listPage, /mock 职位|fallback 职位|兜底职位|模拟职位/i, 'job list must not present fixture or fallback jobs as real');
assert.doesNotMatch(jobCard, /mock 职位|fallback 职位|兜底职位|模拟职位/i, 'job cards must not present fixture or fallback jobs as real');

console.info('miniapp job api source verification passed');
