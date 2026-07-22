import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const readMiniapp = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');

const filtersSource = readMiniapp('src/components/jobs/JobHomeFilters.vue');
const controllerSource = readMiniapp('src/pages/jobs/useJobsHomeController.ts');
const querySource = readMiniapp('src/adapters/miniapp-job-list-query.ts');

const cityPanelStart = filtersSource.indexOf('<view v-if="activePanel === \'city\'"');
const filterPanelStart = filtersSource.indexOf('<view v-if="activePanel === \'filters\'"');
const cityPanel = filtersSource.slice(cityPanelStart, filterPanelStart);
const filterPanel = filtersSource.slice(filterPanelStart);

assert.match(filtersSource, /const activePanel = ref<'city' \| 'filters' \| null>\(null\)/, 'advanced filters must keep a panel separate from city');
assert.match(filterPanel, /aria-label="经验要求"[\s\S]*aria-label="学历要求"/, 'advanced filters must expose formal experience and education controls');
assert.match(filterPanel, /薪资[\s\S]*企业性质[\s\S]*公司规模[\s\S]*所处行业/, 'unsupported advanced filter fields must have visible stop-line copy');
assert.match(filterPanel, /@tap="cancelFilters"/, 'advanced filters must support cancel');
assert.match(filterPanel, /@tap="resetFilters"/, 'advanced filters must support reset');
assert.match(filterPanel, /@tap="applyFilters"/, 'advanced filters must support apply');
assert.doesNotMatch(cityPanel, /经验要求|学历要求|薪资|企业性质|公司规模|所处行业/, 'city panel must not contain advanced filters');

assert.match(filtersSource, /experienceRequirement: draftQuery\.value\.experienceRequirement[\s\S]*educationRequirement: draftQuery\.value\.educationRequirement/, 'apply must only emit the supported experience and education fields');
assert.match(filtersSource, /resetFilters[\s\S]*experienceRequirement: undefined[\s\S]*educationRequirement: undefined/, 'reset must clear only the supported filter fields');
assert.doesNotMatch(filtersSource, /draftQuery\.value\.(salary|companyNature|companyScale|industry)|query\.(salary|companyNature|companyScale|industry)/, 'unsupported fields must not enter the query');
assert.match(controllerSource, /function applyQuery\(query: MiniappJobListQuery\)[\s\S]*activeQuery\.value = \{ \.\.\.query \}[\s\S]*refreshJobs\(\{ source: 'query' \}\)/, 'filter apply/reset must use the real query refresh seam');
assert.match(controllerSource, /page:\s*1[\s\S]*pageSize:\s*JOB_LIST_PAGE_SIZE/, 'filter refresh must request server page one');
assert.match(controllerSource, /jobListRequestVersion[\s\S]*requestVersion !== jobListRequestVersion\.value/, 'late job responses must not overwrite newer filters');
assert.doesNotMatch(querySource, /salary|companyNature|companyScale|industry|filterPublished|fallback|fixture|mock/i, 'job query must not invent unsupported filter fields or fallback paths');

console.info('miniapp job home advanced filter panel verification passed');
