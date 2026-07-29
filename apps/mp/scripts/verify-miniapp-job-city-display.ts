import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');
const filters = readSource('src/components/jobs/JobHomeFilters.vue');
const jobsPage = readSource('src/pages/jobs/index.vue');
const cityPage = readSource('src/pages/jobs/city.vue');

assert.match(filters, /props\.selectedCity\?\.label \|\| selectedExpectation\.value\?\.workCity \|\| props\.query\.city \|\| '城市'/, 'a manually selected city label must take precedence while the current expectation city remains the default');
assert.match(jobsPage, /const selectedCity = ref<JobHomeSelectedCity>\(\)/, 'jobs page must retain the manual city label separately from the API query');
assert.match(jobsPage, /function handleCitySelection\(data: JobHomeSelectedCity\)[\s\S]*selectedCity\.value = data[\s\S]*city: data\.city/, 'city picker results must update both the display state and active job query');
assert.match(cityPage, /selectedCity\.value\.name === '市辖区' \? provinceName : selectedCity\.value\.name/, 'ordinary cities must use their city name while municipality districts use the province name');

console.info('miniapp job city display verification passed');
