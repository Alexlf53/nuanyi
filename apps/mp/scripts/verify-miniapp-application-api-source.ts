import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const applicationApiSource = readSource('src/adapters/miniapp-application-api.ts');
const applicationMapperSource = readSource('src/adapters/miniapp-application-mapper.ts');
const applicationCheckSource = readSource('src/pages/applications/check.vue');
const jobDetailSource = readSource('src/pages/jobs/detail.vue');

assert.match(applicationApiSource, /\/api\/v1\/miniapp\/applications\/precheck/, 'application adapter must call precheck API');
assert.match(applicationApiSource, /\/api\/v1\/miniapp\/applications/, 'application adapter must call create API');
assert.match(applicationApiSource, /method:\s*['"]POST['"]/, 'application adapter must use POST');
assert.match(applicationMapperSource, /resumeCompletion/, 'application mapper must consume API resumeCompletion');
assert.match(applicationMapperSource, /existingApplicationId/, 'application mapper must preserve duplicate application id');
assert.doesNotMatch(applicationCheckSource, /uni\.request/, 'application check page must not call uni.request directly');
assert.doesNotMatch(jobDetailSource, /uni\.request/, 'job detail page must not call uni.request directly');
assert.doesNotMatch(applicationCheckSource, /pending_assignment|pending_follow|following|completed|待分配|待跟进|跟进中|已完单/, 'application page must not display platform lead pool states');
assert.match(applicationCheckSource, /if \(!jobId\.value \|\| submitting\.value \|\| !canApply\.value\)[\s\S]*created\.value = await createApplication\(jobId\.value\)[\s\S]*finally\s*\{[\s\S]*submitting\.value = false[\s\S]*if \(created\.value\)[\s\S]*投递成功/, 'application check page must only create when precheck allows it, release submitting on failure, and show success only after API create returns data');

console.info('miniapp application api source verification passed');
