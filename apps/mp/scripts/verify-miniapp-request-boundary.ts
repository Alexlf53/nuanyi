import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MP_REQUEST_DEFAULT_ERROR_TITLE, resolveMpRequestErrorTitle } from '../src/adapters/mp-request-error.ts';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const sessionSource = readSource('src/adapters/miniapp-session.ts');
const requestSource = readSource('src/adapters/mp-request.ts');
const resumeApiSource = readSource('src/adapters/miniapp-resume-api.ts');
const applicationApiSource = readSource('src/adapters/miniapp-application-api.ts');
const interviewApiSource = readSource('src/adapters/miniapp-interview-api.ts');
const certificationApiSource = readSource('src/adapters/miniapp-disability-certification-api.ts');
const materialUploadAdapterSource = readSource('src/adapters/disability-certification-upload-adapter.ts');
const materialViewSource = readSource('src/adapters/disability-certification-material-view.ts');
const resumePageSource = readSource('src/pages/resume/index.vue');
const resumeEditPageSource = readSource('src/pages/resume/edit.vue');
const recordsPageSource = readSource('src/pages/records/index.vue');
const applicationCheckPageSource = readSource('src/pages/applications/check.vue');
const applicationDetailPageSource = readSource('src/pages/applications/detail.vue');
const certificationPageSource = readSource('src/pages/certification/disability.vue');
const profilePageSource = readSource('src/pages/profile/index.vue');
const messagesPageSource = readSource('src/pages/messages/index.vue');
const displaySources = [
  resumePageSource,
  resumeEditPageSource,
  recordsPageSource,
  applicationCheckPageSource,
  applicationDetailPageSource,
  certificationPageSource,
  profilePageSource,
  messagesPageSource,
].join('\n');
const displayUserCopy = displaySources
  .split('\n')
  .filter((line) => /[\u4e00-\u9fa5]/.test(line))
  .join('\n');

const defaultTitle = resolveMpRequestErrorTitle();
assert.equal(defaultTitle, MP_REQUEST_DEFAULT_ERROR_TITLE);

const jobListTitle = resolveMpRequestErrorTitle('职位加载失败');
assert.equal(jobListTitle, '职位加载失败');

for (const title of [defaultTitle, jobListTitle]) {
  assert.equal(title.includes('http://'), false);
  assert.equal(title.includes('https://'), false);
  assert.equal(title.includes('/api/'), false);
  assert.equal(title.toLowerCase().includes('token'), false);
  assert.equal(title.toLowerCase().includes('authorization'), false);
  assert.equal(title.toLowerCase().includes('header'), false);
}

assert.match(requestSource, /header: options\.header/, 'mp request seam must be able to forward adapter-provided request headers');
assert.match(sessionSource, /MINIAPP_SESSION_USER_ID_HEADER[\s\S]*x-miniapp-session-user-id[\s\S]*MP_MINIAPP_SESSION_USER_ID/, 'miniapp session seam must centralize the temporary dev session user header');
assert.match(resumeApiSource, /fetchMiniappCurrentResume[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*saveMiniappCurrentResume[\s\S]*header: createMiniappSessionHeader\(\)/, 'resume current read and save must carry miniapp session context through the adapter seam');
assert.match(applicationApiSource, /precheckMiniappApplication[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*createMiniappApplication[\s\S]*header: createMiniappSessionHeader\(\)/, 'application precheck and create must carry miniapp session context through the adapter seam');
assert.match(interviewApiSource, /fetchMiniappInterviews[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*fetchMiniappInterviewDetail[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*submitMiniappInterviewAction[\s\S]*header: createMiniappSessionHeader\(\)/, 'interview read and action requests must carry miniapp session context through the adapter seam');
assert.match(certificationApiSource, /fetchMiniappDisabilityCertification[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*submitMiniappDisabilityCertification[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*prepareMiniappDisabilityCertificationUpload[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*uploadPreparedDisabilityCertificationMaterial[\s\S]*\.\.\.createMiniappSessionHeader\(\)/, 'disability certification current, submit, upload preparation, and dev upload must carry miniapp session context through the adapter seam');
assert.match(materialUploadAdapterSource, /getMiniappSessionContext[\s\S]*createMiniappMaterialAccessRequest[\s\S]*miniappSessionUserId: session\.userId/, 'safe material access request must derive session context inside the adapter seam');
assert.match(materialViewSource, /header:\s*\{[\s\S]*x-miniapp-session-user-id[\s\S]*miniappSessionUserId/, 'controlled material access route must include the miniapp session header');
assert.doesNotMatch(displaySources, /\/api\/v1|uni\.request|x-miniapp-session-user-id|MP_MINIAPP_SESSION_USER_ID|createMiniappSessionHeader|getMiniappSessionContext|miniappSessionUserId|\buserId\b|raw backend/i, 'miniapp pages must not own API paths, session/header constants, backend wording, or raw user identifiers');
assert.match(certificationPageSource, /uni\.downloadFile\(\{[\s\S]*url: feedback\.request\.url[\s\S]*header: feedback\.request\.header/, 'material view page may only forward the adapter-provided controlled request to downloadFile');
assert.doesNotMatch(displayUserCopy, /session|header|userId|token|raw backend|backend|登录态|权限码|RBAC|adapter|后台|内部字段/i, 'miniapp user-facing copy must not expose session, header, permission, adapter, or backend wording');

console.info('miniapp request boundary verification passed');
