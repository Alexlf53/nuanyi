import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMiniappJobListRequestData } from '../src/adapters/miniapp-job-list-query';
import { mapMiniappJob } from '../src/adapters/miniapp-job-mapper';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const readMiniapp = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');
const querySource = readMiniapp('src/adapters/miniapp-job-list-query.ts');
const filterSource = readMiniapp('src/components/jobs/JobHomeFilters.vue');
const cardSource = readMiniapp('src/components/JobCard.vue');
const mapperSource = readMiniapp('src/adapters/miniapp-job-mapper.ts');
const controllerSource = readMiniapp('src/pages/jobs/useJobsHomeController.ts');

assert.deepEqual(buildMiniappJobListRequestData({ sort: 'recommended' }), {
  page: 1,
  pageSize: 20,
  sort: 'recommended'
});
assert.deepEqual(buildMiniappJobListRequestData({ sort: 'recommended', page: 3 }), {
  page: 3,
  pageSize: 20,
  sort: 'recommended'
});
assert.match(querySource, /sort\?: 'latest' \| 'nearby' \| 'recommended';/);
assert.match(querySource, /query\.sort === 'latest' \|\| query\.sort === 'nearby' \|\| query\.sort === 'recommended'[\s\S]*data\.sort = query\.sort/);
assert.match(filterSource, /function selectRecommended\(\)[\s\S]*sort: 'recommended'/);
assert.match(filterSource, /query\.sort === 'recommended'/);
assert.match(filterSource, /query\.sort === 'nearby'/);
assert.match(filterSource, /query\.sort === 'latest'/);
assert.match(controllerSource, /const DEFAULT_JOB_HOME_QUERY: MiniappJobListQuery = \{ sort: 'recommended' \};/);
assert.match(controllerSource, /activeQuery = ref<MiniappJobListQuery>\(\{ \.\.\.DEFAULT_JOB_HOME_QUERY \}\)/, 'initial query must explicitly select recommended');
assert.match(controllerSource, /function clearAllQuery\(\)[\s\S]*activeQuery\.value = \{ \.\.\.DEFAULT_JOB_HOME_QUERY \}/, 'clearing all conditions must return to recommended');
assert.doesNotMatch(`${querySource}\n${mapperSource}\n${cardSource}`, /updatedAt.*sort|sortRankedJobs|Math\.sqrt|fallback|mock/i);

const mapped = mapMiniappJob({
  id: 'job-recommended',
  title: '无障碍客服',
  recommendationReasons: [
    { code: 'EXPECTED_CITY_EXACT', label: '工作城市匹配' },
    { code: 'EXPERIENCE_OPEN', label: '经验要求宽松' },
    { code: 'RECENTLY_PUBLISHED', label: '最近发布' }
  ]
});
assert.deepEqual(mapped.recommendationReasons, ['工作城市匹配', '经验要求宽松']);
assert.match(cardSource, /job\.recommendationReasons\.length/);
assert.match(cardSource, /v-for="reason in job\.recommendationReasons"/);
assert.doesNotMatch(cardSource, /量身推荐|推荐算法|匹配分数/);

console.info('miniapp job home recommended sort verification passed');
