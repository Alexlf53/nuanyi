import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const configSource = readSource('src/adapters/mp-config.ts');
const adapterSource = readSource('src/adapters/job-adapter.ts');
const fixtureIndexSource = readSource('src/adapters/mp-fixture.ts');
const jobApiSource = readSource('src/adapters/miniapp-job-api.ts');
const jobListQuerySource = readSource('src/adapters/miniapp-job-list-query.ts');
const jobMapperSource = readSource('src/adapters/miniapp-job-mapper.ts');
const jobRuntimeFixtureSource = readSource('src/adapters/fixtures/job-flow.fixture.ts');
const jobListSectionSource = readSource('src/components/jobs/JobListSection.vue');
const jobCardSource = readSource('src/components/JobCard.vue');
const jobListSource = readSource('src/pages/jobs/index.vue');
const jobHomeFiltersSource = readSource('src/components/jobs/JobHomeFilters.vue');
const jobDetailSource = readSource('src/pages/jobs/detail.vue');
const applicationCheckSource = readSource('src/pages/applications/check.vue');
const pagesSource = [
  jobListSource,
  jobDetailSource,
  applicationCheckSource
].join('\n');
const jobVisibilitySource = [
  adapterSource,
  jobApiSource,
  jobMapperSource,
  jobListSource,
  jobHomeFiltersSource
].join('\n');

assert.match(
  configSource,
  /value\s*===\s*['"]mock['"]\s*\?\s*['"]mock['"]\s*:\s*['"]api['"]/,
  'job data source must default to api unless explicit mock is requested'
);
assert.match(
  configSource,
  /VITE_MP_API_BASE_URL\s*\?\?\s*['"]http:\/\/127\.0\.0\.1:3001['"]/,
  'miniapp preview must default to the local API base URL instead of a relative request path'
);

assert.equal(
  existsSync(join(projectRoot, 'src/adapters/fixtures/jobs.fixture.ts')),
  false,
  'local job fixture file should not remain after API is available'
);

assert.doesNotMatch(fixtureIndexSource, /jobs\.fixture/, 'mp-fixture must not export local job fixture data');
assert.doesNotMatch(adapterSource, /\bjobs\b/, 'job adapter must not import or read local job fixture jobs');
assert.doesNotMatch(adapterSource, /publishedJobs/, 'job adapter must not keep a local publishedJobs fallback');
assert.doesNotMatch(adapterSource, /filterPublishedJobs|publicationState\s*===\s*['"]published['"]/, 'job adapter must not re-filter API-mapped jobs with a page-local publication state rule');
assert.doesNotMatch(adapterSource, /expectations|activeExpectation/, 'job adapter must not drive published job ordering from expectation tab state');
assert.match(jobApiSource, /fetchMiniappJobPage[\s\S]*path:\s*['"]\/api\/v1\/miniapp\/jobs['"][\s\S]*errorTitle:\s*['"]职位加载失败['"]/, 'job list page seam must read published jobs from the miniapp jobs API with safe error copy');
assert.match(jobApiSource, /fetchMiniappJobs[\s\S]*path:\s*['"]\/api\/v1\/miniapp\/jobs['"][\s\S]*errorTitle:\s*['"]职位加载失败['"]/, 'job list compatibility seam must keep reading published jobs from the miniapp jobs API with safe error copy');
assert.match(jobApiSource, /data:\s*buildMiniappJobListRequestData\(query\)/, 'job list seam must sanitize optional filters before sending a WeChat GET request');
assert.match(jobListQuerySource, /normalizeQueryText[\s\S]*trim[\s\S]*keyword[\s\S]*data\.keyword = keyword[\s\S]*city[\s\S]*data\.city = city[\s\S]*experienceRequirement[\s\S]*data\.experienceRequirement = experienceRequirement[\s\S]*educationRequirement[\s\S]*data\.educationRequirement = educationRequirement/, 'job list request query must omit undefined or blank optional filters so the API does not treat them as literal filters');
assert.doesNotMatch(jobApiSource, /keyword:\s*query\.keyword|city:\s*query\.city|experienceRequirement:\s*query\.experienceRequirement|educationRequirement:\s*query\.educationRequirement/, 'job list seam must not pass undefined optional filters directly into uni.request data');
assert.match(jobApiSource, /fetchMiniappJobDetail[\s\S]*path:\s*`\/api\/v1\/miniapp\/jobs\/\$\{encodeURIComponent\(jobId\)\}`[\s\S]*errorTitle:\s*['"]职位详情加载失败['"]/, 'job detail seam must read published job detail from the miniapp jobs API with safe error copy');
assert.match(jobMapperSource, /mapMiniappJobListResponse[\s\S]*extractItems\(response\)\.filter\(isPublished\)\.map\(mapMiniappJob\)/, 'published job filtering must stay inside the API mapper instead of page-local logic');
assert.match(jobMapperSource, /mapMiniappJobDetailResponse[\s\S]*return dto && isPublished\(dto\) \? mapMiniappJob\(dto\) : undefined/, 'job detail mapper must hide unpublished or offline jobs before the detail page can render a view model');
assert.match(jobMapperSource, /extractPagination[\s\S]*hasMore:\s*page < totalPages[\s\S]*mapMiniappJobListPageResponse[\s\S]*pagination:\s*extractPagination\(response,\s*items\.length\)/, 'job list mapper must preserve pagination metadata so the page seam can stop load-more safely');
assert.match(jobMapperSource, /statusText:\s*['"]已上架，可投递['"]/, 'published-job status copy must stay in the API mapper view model');
assert.match(jobMapperSource, /companyDescription[\s\S]*企业说明待同步[\s\S]*statusDescription:\s*['"]职位状态以企业发布和平台审核结果为准。['"][\s\S]*publishedAtText:\s*formatPublishedAt\(publishedAt\)/, 'job detail mapper must provide safe company, status, and published-at display copy for the detail page');
assert.match(adapterSource, /JOB_LIST_PAGE_SIZE\s*=\s*20/, 'job list adapter must lock the miniapp pagination page size to 20');
assert.match(adapterSource, /parsePublishedTimestamp[\s\S]*Date\.parse[\s\S]*sortRankedJobs[\s\S]*publishedAt[\s\S]*companyId\.localeCompare[\s\S]*items:\s*sortedJobItems/, 'job adapter must apply a stable publishedAt-desc and companyId-desc ranking fallback before rendering the published job list');
assert.match(adapterSource, /loadJobHomePageData[\s\S]*fetchMiniappJobPage[\s\S]*page:\s*options\.page\s*\?\?\s*1[\s\S]*pageSize:\s*options\.pageSize\s*\?\?\s*JOB_LIST_PAGE_SIZE/, 'job adapter must expose a paged home-data seam that fixes page size at 20');
assert.doesNotMatch(adapterSource, /catch\s*\{[^}]*getJobHomeData\s*\(/s, 'job list API failure must not fallback to local job data');
assert.doesNotMatch(adapterSource, /catch\s*\{[^}]*createJobHomeData\s*\(\s*emptyJobItems\s*\)/s, 'job list API failure must not be converted into the normal empty job state');
assert.match(pagesSource, /catch\s*\{[\s\S]*setRuntimeState\(['"]error['"]\)/, 'job list page must expose API load failures as the error runtime state');
assert.match(jobListSource, /refreshFeedbackState[\s\S]*职位已更新/, 'job list page must keep a visible refresh feedback state and success copy');
assert.match(jobListSource, /onLoad\(\(\)\s*=>\s*\{[\s\S]*void refreshJobs\(\{\s*source:\s*['"]initial['"]\s*\}\)/, 'job list page must load page 1 from the API when the jobs tab first opens');
assert.match(jobListSource, /onPullDownRefresh\(\(\)\s*=>\s*\{[\s\S]*void refreshJobs\(\{\s*source:\s*['"]pull-down['"]\s*\}\)/, 'job list page must refresh page 1 when the user pulls down on the jobs tab');
assert.match(jobListSource, /finally\s*\{[\s\S]*options\.source === ['"]pull-down['"][\s\S]*uni\.stopPullDownRefresh\(\)/, 'job list page must always stop the native pull-down refresh in finally');
assert.match(jobListSource, /onReachBottom\(\(\)\s*=>\s*\{[\s\S]*void loadMoreJobs\(\)/, 'job list page must load the next page when the list reaches the bottom');
assert.match(jobListSource, /onShow\(\(\)\s*=>\s*\{[\s\S]*hasShownOnce[\s\S]*void refreshJobs\(\{\s*source:\s*['"]show['"]\s*\}\)/, 'job list page must refresh page 1 when returning to the jobs tab while avoiding the first onShow duplicate request');
assert.match(jobListSource, /refreshJobs[\s\S]*if \(isRefreshing\.value\)[\s\S]*uni\.stopPullDownRefresh\(\)[\s\S]*loadMoreJobs[\s\S]*isRefreshing\.value \|\| isLoadingMore\.value/, 'job list page must block duplicate refresh and load-more requests without leaving pull-down refresh hanging');
assert.match(jobListSource, /jobListRequestVersion[\s\S]*const requestVersion = jobListRequestVersion\.value \+ 1[\s\S]*jobListRequestVersion\.value = requestVersion/, 'job list refresh must increment a request version so older load-more responses are invalidated');
assert.match(jobListSource, /loadMoreJobs[\s\S]*const requestVersion = jobListRequestVersion\.value[\s\S]*requestVersion !== jobListRequestVersion\.value[\s\S]*return/, 'job list load-more must discard stale responses when a newer refresh has started');
assert.match(jobListSource, /loadMoreJobs[\s\S]*runtimeState\.value !== ['"]ready['"][\s\S]*!homeData\.value\.hasMore[\s\S]*page:\s*homeData\.value\.page \+ 1[\s\S]*pageSize:\s*JOB_LIST_PAGE_SIZE[\s\S]*items:\s*\[\.\.\.homeData\.value\.jobListScene\.items,\s*\.\.\.nextPageData\.jobListScene\.items\]/, 'job list page must append the next 20-job page instead of replacing existing items');
assert.match(jobListSource, /function retryLoadMoreJobs\(\)[\s\S]*!loadMoreFailed\.value[\s\S]*return[\s\S]*void loadMoreJobs\(\)[\s\S]*@load-more-retry=['"]retryLoadMoreJobs['"]/, 'job list page must let users retry the same failed load-more page without resetting to page 1');
assert.match(jobListSource, /refreshJobs[\s\S]*const requestVersion = jobListRequestVersion\.value \+ 1[\s\S]*requestVersion !== jobListRequestVersion\.value[\s\S]*return/, 'job list refresh must discard stale refresh responses when a newer request has started');
assert.match(jobListSource, /try\s*\{[\s\S]*const nextHomeData = await loadJobHomePageData\(\{ page: 1, pageSize: JOB_LIST_PAGE_SIZE \}\)[\s\S]*homeData\.value = nextHomeData[\s\S]*catch\s*\{[\s\S]*refreshFeedbackState\.value = ['"]idle['"][\s\S]*setRuntimeState\(['"]error['"]\)/, 'job list refresh failure must keep the previous list data instead of replacing it with an empty or mock list');
assert.match(jobListSource, /showUpdatedRefreshFeedback[\s\S]*refreshFeedbackState\.value = ['"]updated['"][\s\S]*1000/, 'job list page must show refreshed success feedback briefly before collapsing the slot');
assert.match(jobListSource, /if \(options\.source === ['"]pull-down['"]\) \{[\s\S]*showUpdatedRefreshFeedback\(\)[\s\S]*\}/, 'job list page must show updated feedback only after pull-down refresh succeeds');
assert.doesNotMatch(jobListSource, /options\.source === ['"]show['"][\s\S]*showUpdatedRefreshFeedback/, 'job list page must not show the refreshed-success slot for silent tab-return refreshes');
assert.match(jobListSource, /showMockToast\(['"]更多职位加载失败，请稍后重试['"]\)/, 'job list page must keep a safe toast when load-more fails without clearing existing jobs');
assert.match(jobListSectionSource, /loadMoreRetry[\s\S]*重试加载更多职位[\s\S]*@tap="\$emit\('loadMoreRetry'\)"[\s\S]*重试加载更多/, 'job list section must expose a visible and accessible retry action after load-more fails');
assert.match(jobListSource, /--jobs-list-top-gap:\s*8rpx/, 'job list page must keep the idle gap between the search bar and the first job card dense');
assert.match(jobListSource, /ny-large-text\.jobs-page[\s\S]*--jobs-list-top-gap:\s*12rpx/, 'job list page must keep the large-text top gap compact without forming a gray block');
assert.match(jobListSource, /jobs-page__refresh-feedback\.is-visible\s*\{[\s\S]*height:\s*92rpx/, 'job list refresh feedback slot must still expand during pull-down refresh');
assert.doesNotMatch(jobListSource, /:expectations=|@open-expectations|openJobExpectations|activeExpectation|expectation-scroll|getExpectationAriaLabel/, 'job home page must not render or drive published job list tabs from job expectations');
assert.doesNotMatch(jobListSource, /jobExpectations|求职期望|管理求职期望/, 'job home page must not keep a job expectation entry on the jobs tab');
assert.doesNotMatch(jobHomeFiltersSource, /openExpectations|管理求职期望|求职期望|expectation-scroll|getExpectationAriaLabel/, 'job home filters must not expose the job expectation entry; that feature belongs under profile/my');
assert.doesNotMatch(jobVisibilitySource, /standardJob|standard[-_]job|jobCatalog|job[-_]catalog|standardCatalog|标准岗位|岗位目录|jobCode|allowedJobCodes|visibleJobCodes|catalog\.includes|includes\([^)]*jobCode/i, 'miniapp published job visibility must not depend on local standard job catalog enums or whitelists');
assert.doesNotMatch(`${jobMapperSource}\n${adapterSource}\n${jobListSource}\n${jobDetailSource}\n${applicationCheckSource}`, /standardJobCode|standardJobName/, 'miniapp jobs and application-check runtime paths must not directly expose or consume standardJobCode/standardJobName fields');
assert.match(jobHomeFiltersSource, /job-home-filters__search-bar[\s\S]*搜索职位功能稍后开放[\s\S]*搜索职位、公司或关键词/, 'job home filters must render a full search bar below the quick-filter tabs without faking search');
assert.match(jobHomeFiltersSource, /job-home-filters__search-readiness[\s\S]*稍后开放/, 'job home filters must show visible search readiness copy');
assert.match(readSource('src/pages/jobs/job-view.ts'), /getQuickFilterToast[\s\S]*筛选稍后开放，当前职位列表不会改变/, 'job quick filters must explain readiness without pretending the list was filtered or sorted');
assert.match(jobHomeFiltersSource, /job-home-filters__filters[\s\S]*job-home-filters__quick[\s\S]*job-home-filters__search-row[\s\S]*job-home-filters__search-bar/, 'job search bar must sit below the 全部/附近/最新 quick-filter row');
assert.match(jobListSectionSource, /<RuntimeState v-if="runtimeCopy"[\s\S]*<template v-else>[\s\S]*<JobCard v-for="job in jobs"/, 'job list section must render runtime state instead of job cards when API empty or error state is active');
assert.doesNotMatch(jobRuntimeFixtureSource, /error:[\s\S]{0,160}(已上架|已发布|可投递成功|真实职位)/, 'job list error runtime copy must not claim published or successful jobs when the API load fails');
assert.match(adapterSource, /const jobDetailUnavailableRuntimeCopy: RuntimeStateCopy = \{[\s\S]*title:\s*['"]职位信息暂不可用['"][\s\S]*actionText:\s*['"]返回职位首页['"][\s\S]*loadJobDetailWithState[\s\S]*source:\s*['"]unavailable['"][\s\S]*runtimeCopy:\s*jobDetailUnavailableRuntimeCopy[\s\S]*actionKind:\s*['"]back['"]/, 'job detail adapter must surface unpublished or missing detail as a safe unavailable runtime state');
assert.match(adapterSource, /catch\s*\(error\)[\s\S]*source:\s*['"]error['"][\s\S]*createJobDetailErrorRuntimeCopy\([\s\S]*error instanceof Error \? error\.message : ['"]职位详情加载失败['"][\s\S]*actionKind:\s*['"]retry['"]/, 'job detail API failure must map into a safe retryable runtime state instead of being swallowed into undefined');
assert.match(adapterSource, /export async function loadJobDetail\(jobId\?: string\): Promise<JobSummary \| undefined> \{[\s\S]*loadJobDetailWithState\(jobId\)\)\.data/, 'job detail compatibility wrapper must read from the new stateful adapter seam');
assert.match(jobDetailSource, /const runtimeCopy = ref<RuntimeStateCopy \| undefined>\(\)[\s\S]*const runtimeActionKind = ref<['"]back['"] \| ['"]retry['"]>\(['"]back['"]\)/, 'job detail page must track safe runtime copy and action kind from the adapter seam');
assert.match(jobDetailSource, /jobId\.value = typeof query\?\.id === ['"]string['"][\s\S]*typeof query\?\.jobId === ['"]string['"] \? query\.jobId : undefined/, 'job detail page must support direct navigation by stable id or jobId query parameter without relying on list cache');
assert.match(jobDetailSource, /const result = await loadJobDetailWithState\(jobId\.value\)[\s\S]*runtimeCopy\.value = result\.source === ['"]api['"] \? undefined : result\.runtimeCopy[\s\S]*runtimeActionKind\.value = result\.actionKind \?\? ['"]back['"]/, 'job detail page must consume safe runtime state from the adapter seam');
assert.match(jobDetailSource, /function handleRuntimeAction\(\) \{[\s\S]*runtimeActionKind\.value === ['"]retry['"][\s\S]*refreshJobDetail\(\)[\s\S]*goJobs\(\)/, 'job detail runtime state must keep retry and back-home actions explicit');
for (const detailField of [
  'jobDetail.title',
  'jobDetail.salaryRange',
  'jobDetail.companyName',
  'jobDetail.workDistrict',
  'jobDetail.experienceRequirement',
  'jobDetail.educationRequirement',
  'visibleTags',
  'jobDetail.detail',
  'jobDetail.companyDescription',
  'jobDetail.statusText',
  'jobDetail.publishedAtText',
  'jobDetail.headcountText',
  'jobDetail.workTime',
  'benefitText',
  'jobDetail.workAddress',
  'distanceCopy',
  '薪资月数：以企业发布信息为准',
]) {
  assert.match(jobDetailSource, new RegExp(detailField.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `job detail page must render ${detailField} from the adapter view model`);
}
assert.match(jobDetailSource, /primaryActionText[\s\S]*查看投递条件[\s\S]*:primary-text=['"]primaryActionText['"][\s\S]*secondary-text=['"]返回职位首页['"][\s\S]*@primary=['"]goCheck['"]/, 'job detail primary action must remain a precheck/readiness entry instead of claiming local application success');
assert.match(jobDetailSource, /goCheck\(\)[\s\S]*!job\.value[\s\S]*职位信息暂不可用[\s\S]*\/pages\/applications\/check\?jobId=\$\{job\.value\.id\}/, 'job detail precheck entry must navigate with the adapter job id and avoid opening the application check without job data');
assert.match(applicationCheckSource, /jobId\.value = typeof query\?\.jobId === ['"]string['"] \? query\.jobId : ['"]['"][\s\S]*loadApplicationCheckData\(jobId\.value\)[\s\S]*jobId\.value \? await precheckApplication\(jobId\.value\) : undefined[\s\S]*createApplication\(jobId\.value\)/, 'application check page must keep the detail jobId through read, precheck, and official create seams');
assert.doesNotMatch(jobDetailSource, /立即投递|立即申请|申请成功|投递成功|已提交投递|沟通成功/, 'job detail page must not claim application or communication success before the official application API is wired');
assert.match(jobDetailSource, /showMapReadiness[\s\S]*地图查看能力准备中/, 'job detail unfinished map action must show readiness copy instead of pretending production map support');
assert.match(jobDetailSource, /openingCheck[\s\S]*primaryActionText[\s\S]*正在打开[\s\S]*goCheck\(\)[\s\S]*正在打开投递条件[\s\S]*complete:\s*\(\)\s*=>\s*\{[\s\S]*openingCheck\.value = false/, 'job detail precheck entry must show safe opening feedback and prevent duplicate navigation');
assert.match(jobDetailSource, /进入投递前会先校验简历和认证资料，当前页面不会直接提交投递。/, 'job detail page must explain that the precheck entry does not directly submit an application');
assert.doesNotMatch(adapterSource, /catch\s*\{[^}]*return undefined/s, 'job detail API failure must not silently collapse to undefined');
assert.doesNotMatch(jobDetailSource.replace(/<script[\s\S]*?<\/script>/g, ''), /undefined|null|raw backend|statusCode|token|session/i, 'job detail visible template must not expose raw undefined, null, backend, status, token, or session copy');
assert.doesNotMatch(jobListSource, /已上架，可投递|真实职位已接入|企业已上架职位|mock 职位|fallback 职位|兜底职位|模拟职位/i, 'job list page must not hardcode published-job source or fallback-as-real-job copy');
assert.doesNotMatch(jobDetailSource, /已上架，可投递|真实职位已接入|企业已上架职位|mock 职位|fallback 职位|兜底职位|模拟职位/i, 'job detail page must not hardcode published-job source or fallback-as-real-job copy');
assert.doesNotMatch(jobCardSource, /已上架，可投递|真实职位已接入|企业已上架职位|mock 职位|fallback 职位|兜底职位|模拟职位/i, 'job card must not hardcode published-job source or fallback-as-real-job copy');
assert.doesNotMatch(pagesSource, /uni\.request/, 'job pages must keep requests behind the adapter layer');

console.info('miniapp job api source verification passed');
