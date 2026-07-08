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
const applicationRecordSource = readSource('src/pages/records/index.vue');
const applicationDetailSource = readSource('src/pages/applications/detail.vue');

assert.match(applicationApiSource, /\/api\/v1\/miniapp\/applications\/precheck/, 'application adapter must call precheck API');
assert.match(applicationApiSource, /\/api\/v1\/miniapp\/applications/, 'application adapter must call create API');
assert.match(applicationApiSource, /method:\s*['"]POST['"]/, 'application adapter must use POST');
assert.match(applicationApiSource, /createMiniappApplication[\s\S]*errorTitle:\s*['"]投递失败['"]/, 'application create request must keep safe failure copy instead of success-like wording');
assert.doesNotMatch(applicationApiSource, /errorTitle:\s*['"][^'"]*(投递成功|已投递)[^'"]*['"]/, 'application create request failure title must not drift into success-like wording');
assert.match(applicationMapperSource, /resumeCompletion/, 'application mapper must consume API resumeCompletion');
assert.match(applicationMapperSource, /existingApplicationId/, 'application mapper must preserve duplicate application id');
assert.match(applicationMapperSource, /success['"]?\s+in[\s\S]*success === false[\s\S]*return undefined[\s\S]*mapMiniappApplicationCreateResponse[\s\S]*if \(!dto\)[\s\S]*return undefined/, 'application create mapper must turn structured API failure envelopes into undefined instead of success state');
assert.match(applicationCheckSource, /if \(!jobId\.value \|\| submitting\.value \|\| !canApply\.value\)[\s\S]*created\.value = await createApplication\(jobId\.value\)[\s\S]*finally\s*\{[\s\S]*submitting\.value = false[\s\S]*if \(created\.value\)[\s\S]*投递成功/, 'application check page must only create when precheck allows it, release submitting on failure, and show success only after API create returns data');
assert.match(applicationCheckSource, /return submitting\.value \? ['"]投递中['"] : ['"]确认投递['"]/, 'application check page must return to retryable confirm copy after create failure releases submitting');
assert.match(applicationCheckSource, /primaryActionDisabled\s*=\s*computed\(\(\)\s*=>[\s\S]*loading\.value \|\| submitting\.value \|\| !canApply\.value\)/, 'application check page must only disable the primary action while loading, submitting, or blocked so create failure can retry after submitting releases');
assert.doesNotMatch(applicationCheckSource, /catch[\s\S]*(created\.value|投递成功|openCreatedApplicationDetail|openRecords)/, 'application create failure must not be caught into success state, detail navigation, or records navigation');
assert.doesNotMatch(`${applicationCheckSource}\n${applicationRecordSource}\n${applicationDetailSource}`, /MINIAPP_APPLICATION_|statusCode|debug|token|dto|DTO|error\.code|success:\s*false/i, 'application pages must not expose structured API error codes, status, debug, token, or DTO wording');

console.info('miniapp application api source verification passed');
