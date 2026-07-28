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
const applicationRecordSource = readSource('src/pages/records/index.vue');
const applicationDetailSource = readSource('src/subpackages/applications/detail.vue');
const jobDetailSource = readSource('src/subpackages/job/detail.vue');

assert.match(applicationApiSource, /\/api\/v1\/miniapp\/applications\/precheck/, 'application adapter must call precheck API');
assert.match(applicationApiSource, /\/api\/v1\/miniapp\/applications/, 'application adapter must call create API');
assert.match(applicationApiSource, /method:\s*['"]POST['"]/, 'application adapter must use POST');
assert.match(applicationApiSource, /createMiniappApplication[\s\S]*errorTitle:\s*['"]投递失败['"]/, 'application create request must keep safe failure copy instead of success-like wording');
assert.doesNotMatch(applicationApiSource, /errorTitle:\s*['"][^'"]*(投递成功|已投递)[^'"]*['"]/, 'application create request failure title must not drift into success-like wording');
assert.match(applicationMapperSource, /resumeCompletion/, 'application mapper must consume API resumeCompletion');
assert.match(applicationMapperSource, /existingApplicationId/, 'application mapper must preserve duplicate application id');
assert.match(applicationMapperSource, /success['"]?\s+in[\s\S]*success === false[\s\S]*return undefined[\s\S]*mapMiniappApplicationCreateResponse[\s\S]*if \(!dto\)[\s\S]*return undefined/, 'application create mapper must turn structured API failure envelopes into undefined instead of success state');
assert.match(jobDetailSource, /showApplicationBlockedModal[\s\S]*disability_certification_required[\s\S]*请先完成残障认证[\s\S]*去认证/, 'disability certification must block with an actionable modal');
assert.match(jobDetailSource, /realname_required[\s\S]*请先完成实名认证/, 'realname must keep its own blocking prompt');
assert.match(jobDetailSource, /duplicate_application[\s\S]*你已投递该职位[\s\S]*查看投递记录/, 'duplicate applications must direct the user to records');
assert.match(jobDetailSource, /reason: ['"]job_not_found['"] \| ['"]job_not_published['"][\s\S]*reason === ['"]job_not_found['"] \? ['"]职位不存在或已被删除。['"] : ['"]职位已下线。['"]/, 'unavailable jobs must keep distinct user-facing copy');
assert.match(jobDetailSource, /reason !== ['"]resume_incomplete['"]/, 'resume completeness must not block the direct application flow');
assert.match(jobDetailSource, /投递成功[\s\S]*setTimeout[\s\S]*\/pages\/records\/index/, 'API-created applications must toast then enter records');
assert.doesNotMatch(`${jobDetailSource}\n${applicationRecordSource}\n${applicationDetailSource}`, /MINIAPP_APPLICATION_|statusCode|debug|token|dto|DTO|error\.code|success:\s*false/i, 'application pages must not expose structured API error codes, status, debug, token, or DTO wording');
assert.match(jobDetailSource, /precheckApplication\(job\.value\.id\)[\s\S]*createApplication\(job\.value\.id\)/, 'job detail must precheck and create through the formal application adapter');
assert.doesNotMatch(jobDetailSource, /pages\/applications\/check/, 'job detail must not navigate through the removed application check page');

console.info('miniapp application api source verification passed');
