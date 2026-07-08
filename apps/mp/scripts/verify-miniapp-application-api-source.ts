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

assert.match(applicationApiSource, /\/api\/v1\/miniapp\/applications\/precheck/, 'application adapter must call precheck API');
assert.match(applicationApiSource, /\/api\/v1\/miniapp\/applications/, 'application adapter must call create API');
assert.match(applicationApiSource, /method:\s*['"]POST['"]/, 'application adapter must use POST');
assert.match(applicationMapperSource, /resumeCompletion/, 'application mapper must consume API resumeCompletion');
assert.match(applicationMapperSource, /existingApplicationId/, 'application mapper must preserve duplicate application id');
assert.match(applicationCheckSource, /if \(!jobId\.value \|\| submitting\.value \|\| !canApply\.value\)[\s\S]*created\.value = await createApplication\(jobId\.value\)[\s\S]*finally\s*\{[\s\S]*submitting\.value = false[\s\S]*if \(created\.value\)[\s\S]*投递成功/, 'application check page must only create when precheck allows it, release submitting on failure, and show success only after API create returns data');

console.info('miniapp application api source verification passed');
