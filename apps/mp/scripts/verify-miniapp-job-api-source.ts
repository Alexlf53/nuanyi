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
const pagesSource = [
  readSource('src/pages/jobs/index.vue'),
  readSource('src/pages/jobs/detail.vue'),
  readSource('src/pages/applications/check.vue')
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
assert.match(adapterSource, /items:\s*jobItems/, 'job adapter must trust miniapp job mapper output as the displayable job list');
assert.doesNotMatch(adapterSource, /catch\s*\{[^}]*getJobHomeData\s*\(/s, 'job list API failure must not fallback to local job data');
assert.doesNotMatch(adapterSource, /catch\s*\{[^}]*createJobHomeData\s*\(\s*emptyJobItems\s*\)/s, 'job list API failure must not be converted into the normal empty job state');
assert.match(pagesSource, /catch\s*\{[\s\S]*setRuntimeState\(['"]error['"]\)/, 'job list page must expose API load failures as the error runtime state');
assert.match(pagesSource, /async function refreshJobs\(\)/, 'job list page must keep a reusable refresh function for initial load and retry');
assert.doesNotMatch(adapterSource, /catch\s*\{[^}]*getJobDetail\s*\(/s, 'job detail API failure must not fallback to local job data');
assert.doesNotMatch(pagesSource, /uni\.request/, 'job pages must keep requests behind the adapter layer');

console.info('miniapp job api source verification passed');
