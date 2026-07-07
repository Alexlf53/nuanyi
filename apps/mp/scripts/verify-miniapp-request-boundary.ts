import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MP_REQUEST_DEFAULT_ERROR_TITLE,
  MP_REQUEST_FORBIDDEN_ERROR_TITLE,
  MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE,
  resolveMpRequestErrorTitle
} from '../src/adapters/mp-request-error.ts';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

function collectStringLiterals(source: string) {
  const literals: string[] = [];
  const stringPattern = /(['"`])((?:\\.|(?!\1)[^\r\n])*?)\1/g;

  for (const line of source.split('\n')) {
    let match: RegExpExecArray | null;
    stringPattern.lastIndex = 0;

    while ((match = stringPattern.exec(line)) !== null) {
      const value = match[2].trim();

      if (/[\u4e00-\u9fa5]/.test(value) && !/[\r\n{}()[\]=;]/.test(value)) {
        literals.push(value);
      }
    }
  }

  return literals;
}

function collectVueTextNodes(source: string) {
  if (!source.includes('<template')) {
    return [];
  }

  return source
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .match(/>([^<]*[\u4e00-\u9fa5][^<]*)</g)
    ?.map((value) => value.slice(1, -1).trim())
    .filter(Boolean) ?? [];
}

function collectVisibleCopy(source: string) {
  return [
    ...collectStringLiterals(source),
    ...collectVueTextNodes(source),
  ].join('\n');
}

const sessionSource = readSource('src/adapters/miniapp-session.ts');
const mpConfigSource = readSource('src/adapters/mp-config.ts');
const requestSource = readSource('src/adapters/mp-request.ts');
const requestErrorSource = readSource('src/adapters/mp-request-error.ts');
const resumeApiSource = readSource('src/adapters/miniapp-resume-api.ts');
const applicationApiSource = readSource('src/adapters/miniapp-application-api.ts');
const interviewApiSource = readSource('src/adapters/miniapp-interview-api.ts');
const certificationApiSource = readSource('src/adapters/miniapp-disability-certification-api.ts');
const applicationAdapterSource = readSource('src/adapters/application-adapter.ts');
const interviewAdapterSource = readSource('src/adapters/interview-adapter.ts');
const messageAdapterSource = readSource('src/adapters/message-adapter.ts');
const profileAdapterSource = readSource('src/adapters/profile-adapter.ts');
const disabilityCertificationMapperSource = readSource('src/adapters/miniapp-disability-certification-mapper.ts');
const materialUploadAdapterSource = readSource('src/adapters/disability-certification-upload-adapter.ts');
const materialViewSource = readSource('src/adapters/disability-certification-material-view.ts');
const resumePageSource = readSource('src/pages/resume/index.vue');
const resumeEditPageSource = readSource('src/pages/resume/edit.vue');
const jobExpectationPageSource = readSource('src/pages/jobs/expectations.vue');
const jobExpectationAdapterSource = readSource('src/adapters/job-expectation-adapter.ts');
const recordsPageSource = readSource('src/pages/records/index.vue');
const applicationCheckPageSource = readSource('src/pages/applications/check.vue');
const applicationDetailPageSource = readSource('src/pages/applications/detail.vue');
const certificationPageSource = readSource('src/pages/certification/disability.vue');
const profilePageSource = readSource('src/pages/profile/index.vue');
const messagesPageSource = readSource('src/pages/messages/index.vue');
const pageComponentSource = [
  readSource('src/pages/jobs/index.vue'),
  readSource('src/pages/jobs/detail.vue'),
  jobExpectationPageSource,
  readSource('src/pages/resume/index.vue'),
  readSource('src/pages/resume/edit.vue'),
  readSource('src/pages/records/index.vue'),
  readSource('src/pages/applications/check.vue'),
  readSource('src/pages/applications/detail.vue'),
  readSource('src/pages/certification/disability.vue'),
  readSource('src/pages/profile/index.vue'),
  readSource('src/pages/messages/index.vue'),
  readSource('src/components/BottomActionBar.vue'),
  readSource('src/components/JobCard.vue'),
  readSource('src/components/MessagePanel.vue'),
  readSource('src/components/applications/ApplicationInterviewSection.vue'),
  readSource('src/components/certification/SafeMaterialPreview.vue'),
  readSource('src/components/profile/ProfileCertificationEntry.vue'),
  readSource('src/components/records/RecordCard.vue'),
].join('\n');
const displaySources = [
  jobExpectationPageSource,
  resumePageSource,
  resumeEditPageSource,
  recordsPageSource,
  applicationCheckPageSource,
  applicationDetailPageSource,
  certificationPageSource,
  profilePageSource,
  messagesPageSource,
].join('\n');
const displayUserCopy = collectVisibleCopy(displaySources);
const adapterUserCopy = [
  requestErrorSource,
  resumeApiSource,
  applicationApiSource,
  interviewApiSource,
  certificationApiSource,
  applicationAdapterSource,
  interviewAdapterSource,
  messageAdapterSource,
  profileAdapterSource,
  disabilityCertificationMapperSource,
].map(collectVisibleCopy).join('\n');
const authErrorVisibleCopy = `${displayUserCopy}\n${adapterUserCopy}`;
const sessionAdapterConsumerSource = [
  readSource('src/adapters/miniapp-job-api.ts'),
  resumeApiSource,
  applicationApiSource,
  interviewApiSource,
  certificationApiSource,
  materialUploadAdapterSource,
  materialViewSource,
].join('\n');
const businessMapperSource = [
  jobExpectationAdapterSource,
  applicationAdapterSource,
  interviewAdapterSource,
  messageAdapterSource,
  profileAdapterSource,
  disabilityCertificationMapperSource,
].join('\n');
const candidateSessionUxSource = [
  readSource('src/adapters/miniapp-job-api.ts'),
  resumeApiSource,
  applicationApiSource,
  interviewApiSource,
  certificationApiSource,
].join('\n');
const mvpRuntimeBoundarySource = [
  pageComponentSource,
  businessMapperSource,
  resumeApiSource,
  applicationApiSource,
  interviewApiSource,
  certificationApiSource,
  materialUploadAdapterSource,
  materialViewSource,
].join('\n');
const publishedJobSource = [
  readSource('src/pages/jobs/index.vue'),
  readSource('src/pages/jobs/detail.vue'),
  readSource('src/components/jobs/JobListSection.vue'),
  readSource('src/components/JobCard.vue'),
  readSource('src/adapters/job-adapter.ts'),
  readSource('src/adapters/miniapp-job-api.ts'),
  readSource('src/adapters/miniapp-job-mapper.ts'),
  readSource('src/adapters/fixtures/job-flow.fixture.ts'),
].join('\n');

const defaultTitle = resolveMpRequestErrorTitle();
assert.equal(defaultTitle, MP_REQUEST_DEFAULT_ERROR_TITLE);

const jobListTitle = resolveMpRequestErrorTitle('职位加载失败');
assert.equal(jobListTitle, '职位加载失败');
assert.equal(resolveMpRequestErrorTitle('接口不可用', 401), MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE);
assert.equal(resolveMpRequestErrorTitle('权限不足', 403), MP_REQUEST_FORBIDDEN_ERROR_TITLE);

for (const title of [
  defaultTitle,
  jobListTitle,
  MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE,
  MP_REQUEST_FORBIDDEN_ERROR_TITLE,
]) {
  assert.equal(title.includes('http://'), false);
  assert.equal(title.includes('https://'), false);
  assert.equal(title.includes('/api/'), false);
  assert.equal(title.includes('401'), false);
  assert.equal(title.includes('403'), false);
  assert.equal(title.toLowerCase().includes('token'), false);
  assert.equal(title.toLowerCase().includes('authorization'), false);
  assert.equal(title.toLowerCase().includes('header'), false);
  assert.equal(title.toLowerCase().includes('session'), false);
  assert.equal(title.toLowerCase().includes('backend'), false);
  assert.equal(title.toLowerCase().includes('stack'), false);
  assert.equal(title.includes('权限码'), false);
  assert.equal(title.includes('RBAC'), false);
}

assert.match(requestSource, /header: options\.header/, 'mp request seam must be able to forward adapter-provided request headers');
assert.match(requestSource, /resolveMpRequestErrorTitle\(options\.errorTitle,\s*response\.statusCode\)/, 'mp request seam must map 401 and 403 responses before showing user-facing errors');
assert.doesNotMatch(requestSource, /showRequestError\([^)]*response|new Error\([^)]*response|response\.errMsg|response\.header|response\.cookies|stack/, 'mp request seam must not surface raw backend response details in user-facing errors');
assert.match(requestSource, /showRequestError\(errorTitle\)[\s\S]*reject\(new Error\(errorTitle\)\)/, 'candidate session runtime smoke must reject and toast only the safe mapped error title');
assert.match(requestSource, /success: \(response\)[\s\S]*response\.statusCode >= 200[\s\S]*response\.statusCode < 300[\s\S]*resolve\(response\.data as T\)[\s\S]*resolveMpRequestErrorTitle\(options\.errorTitle,\s*response\.statusCode\)/, 'candidate session runtime smoke must keep raw response status handling inside the request seam');
assert.doesNotMatch(requestSource, /showRequestError\([^)]*statusCode|showRequestError\([^)]*errMsg|reject\(new Error\([^)]*statusCode|reject\(new Error\([^)]*errMsg/i, 'candidate session runtime smoke must not expose status codes or backend error messages through toast or thrown errors');
assert.match(requestErrorSource, /statusCode === 401[\s\S]*MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE[\s\S]*statusCode === 403[\s\S]*MP_REQUEST_FORBIDDEN_ERROR_TITLE/, 'request error seam must own auth and forbidden response copy mapping');
assert.match(requestErrorSource, /请重新进入小程序后再试[\s\S]*当前账号暂不能进行此操作/, '401 and 403 copy must stay candidate-facing Chinese');
assert.deepEqual(
  [
    resolveMpRequestErrorTitle('职位加载失败', 401),
    resolveMpRequestErrorTitle('简历加载失败', 401),
    resolveMpRequestErrorTitle('投递失败', 401),
    resolveMpRequestErrorTitle('面试详情加载失败', 401),
    resolveMpRequestErrorTitle('认证信息加载失败', 401),
  ],
  Array(5).fill(MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE),
  'candidate session failed UX smoke must map all miniapp 401 and expired-session branches to the same safe Chinese copy',
);
assert.deepEqual(
  [
    resolveMpRequestErrorTitle('职位加载失败', 403),
    resolveMpRequestErrorTitle('简历加载失败', 403),
    resolveMpRequestErrorTitle('投递失败', 403),
    resolveMpRequestErrorTitle('面试详情加载失败', 403),
    resolveMpRequestErrorTitle('认证信息加载失败', 403),
  ],
  Array(5).fill(MP_REQUEST_FORBIDDEN_ERROR_TITLE),
  'candidate session failed UX smoke must map all miniapp 403 branches to the same safe Chinese copy',
);
assert.match(mpConfigSource, /MP_MINIAPP_SESSION_USER_ID[\s\S]*VITE_MP_SESSION_USER_ID/, 'temporary dev session source must stay isolated in mp config');
assert.match(sessionSource, /MINIAPP_SESSION_USER_ID_HEADER[\s\S]*x-miniapp-session-user-id[\s\S]*MP_MINIAPP_SESSION_USER_ID/, 'miniapp session seam must centralize the temporary dev session user header');
assert.match(sessionSource, /getMiniappSessionContext[\s\S]*createMiniappSessionHeader/, 'miniapp session provider swap must stay behind provider helpers consumed by adapters');
assert.doesNotMatch(sessionSource, /uni\.request|mpRequest|\/api\/v1|permissionCode|permissions|roles|dataScope/i, 'miniapp session provider seam must not become a request client or RBAC policy consumer');
assert.match(sessionSource, /miniappSessionProvider[\s\S]*mode: ['"]dev-header['"][\s\S]*async login\(\)[\s\S]*return undefined[\s\S]*resolveCandidateSession\(\)[\s\S]*createDevHeaderMiniappSessionContext/, 'real login provider consumption smoke must keep the default provider in dev-header mode and resolve only the dev header context');
assert.doesNotMatch(sessionSource, /async login\(\)[\s\S]*return\s+\{[\s\S]*(code|sessionKey|openId|unionId)/, 'real login provider consumption smoke must not return real login identifiers from the default provider');
assert.match(sessionSource, /MiniappWechatLoginProviderResult[\s\S]*code\?[\s\S]*sessionKey\?[\s\S]*openId\?[\s\S]*unionId\?[\s\S]*MiniappSessionProviderContract[\s\S]*login\(\)[\s\S]*resolveCandidateSession\(\)/, 'real WeChat login provider seam pack must expose a replaceable login and candidate-session contract inside the provider seam');
assert.match(sessionSource, /mode: ['"]dev-header['"][\s\S]*async login\(\)[\s\S]*return undefined[\s\S]*resolveCandidateSession\(\)[\s\S]*createDevHeaderMiniappSessionContext/, 'real WeChat login provider seam pack must keep the default provider on dev header without claiming real login');
assert.doesNotMatch(sessionSource, /uni\.login|wx\.login|getUserProfile|loginCode|authCode|jsCode|accessToken|refreshToken|真实微信登录已接入|正式登录已接入/i, 'real WeChat login provider seam pack must not call real login APIs or claim production login in the current dev provider');
assert.doesNotMatch(mpConfigSource, /sessionKey|openId|unionId|loginCode|authCode|jsCode|accessToken|refreshToken|真实微信登录已接入|正式登录已接入/i, 'real WeChat login production readiness delta must not add login identifiers or production-complete copy to mp config');
assert.doesNotMatch(requestSource, /uni\.login|wx\.login|getUserProfile|sessionKey|openId|unionId|loginCode|authCode|jsCode/i, 'request seam must not become the real login provider or expose login contract details');
assert.doesNotMatch(pageComponentSource, /uni\.login|wx\.login|getUserProfile|getMiniappSessionContext|createMiniappSessionHeader|MINIAPP_SESSION_USER_ID_HEADER|MP_MINIAPP_SESSION_USER_ID|VITE_MP_SESSION_USER_ID|x-miniapp-session-user-id|sessionKey|openId|unionId|loginCode|authCode|jsCode/i, 'real login provider contract preflight must keep login, header, and session details out of pages and components');
assert.doesNotMatch(businessMapperSource, /uni\.login|wx\.login|getUserProfile|sessionKey|openId|unionId|loginCode|authCode|jsCode|MINIAPP_SESSION_USER_ID_HEADER|MP_MINIAPP_SESSION_USER_ID|VITE_MP_SESSION_USER_ID|x-miniapp-session-user-id/i, 'real login provider contract preflight must keep login details out of business adapters and mappers');
assert.doesNotMatch(businessMapperSource, /\bcode\b|sessionKey|openId|unionId|token|raw backend|\bheader\b|\buserId\b/i, 'business mappers must not hold real WeChat login provider details or dev session request metadata');
assert.match(resumeApiSource, /fetchMiniappCurrentResume[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*saveMiniappCurrentResume[\s\S]*header: createMiniappSessionHeader\(\)/, 'resume current read and save must carry miniapp session context through the adapter seam');
assert.match(applicationApiSource, /precheckMiniappApplication[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*createMiniappApplication[\s\S]*header: createMiniappSessionHeader\(\)/, 'application precheck and create must carry miniapp session context through the adapter seam');
assert.match(interviewApiSource, /fetchMiniappInterviews[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*fetchMiniappInterviewDetail[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*submitMiniappInterviewAction[\s\S]*header: createMiniappSessionHeader\(\)/, 'interview read and action requests must carry miniapp session context through the adapter seam');
assert.match(certificationApiSource, /fetchMiniappDisabilityCertification[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*submitMiniappDisabilityCertification[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*prepareMiniappDisabilityCertificationUpload[\s\S]*header: createMiniappSessionHeader\(\)[\s\S]*uploadPreparedDisabilityCertificationMaterial[\s\S]*\.\.\.createMiniappSessionHeader\(\)/, 'disability certification current, submit, upload preparation, and dev upload must carry miniapp session context through the adapter seam');
assert.doesNotMatch(candidateSessionUxSource, /token|openId|unionId|sessionKey|loginCode|authCode|jsCode|raw backend|error stack|permissionCode/i, 'candidate session UX API seams must not expose login tokens, raw backend details, or permission codes');
assert.match(candidateSessionUxSource, /职位加载失败[\s\S]*职位详情加载失败[\s\S]*简历加载失败[\s\S]*简历保存失败[\s\S]*投递校验失败[\s\S]*投递失败[\s\S]*面试进展加载失败[\s\S]*面试详情加载失败[\s\S]*接受面试失败[\s\S]*拒绝面试失败[\s\S]*认证信息加载失败[\s\S]*认证资料提交失败[\s\S]*材料准备失败/, 'candidate session provider adapter smoke must keep job, resume, application, interview, and certification request failures mapped to safe Chinese copy');
assert.match(sessionAdapterConsumerSource, /fetchMiniappJobPage[\s\S]*fetchMiniappJobs[\s\S]*mpRequest[\s\S]*fetchMiniappCurrentResume[\s\S]*createMiniappSessionHeader[\s\S]*precheckMiniappApplication[\s\S]*createMiniappSessionHeader[\s\S]*fetchMiniappInterviews[\s\S]*createMiniappSessionHeader[\s\S]*fetchMiniappDisabilityCertification[\s\S]*createMiniappSessionHeader[\s\S]*createMiniappMaterialAccessRequest/, 'candidate session provider adapter smoke must keep job, resume, application, interview, certification, and material access behind adapter/request seams');
assert.doesNotMatch(sessionAdapterConsumerSource, /uni\.login|wx\.login|getUserProfile|sessionKey|openId|unionId|loginCode|authCode|jsCode|raw backend|error stack|permissionCode|permissions|roles|dataScope|availableActions|disabledReason/i, 'candidate session provider adapter smoke must not turn adapter request seams into login or RBAC policy consumers');
assert.doesNotMatch(sessionAdapterConsumerSource, /真实微信登录已完成|正式登录完成|生产登录完成|微信登录生产闭环|dev header 已可生产|fallback 登录成功/i, 'real WeChat login production readiness delta must not present dev header or fallback seams as production login completion');
assert.match(materialUploadAdapterSource, /getMiniappSessionContext[\s\S]*createMiniappMaterialAccessRequest[\s\S]*miniappSessionUserId: session\.userId/, 'safe material access request must derive session context inside the adapter seam');
assert.match(materialViewSource, /header:\s*\{[\s\S]*x-miniapp-session-user-id[\s\S]*miniappSessionUserId/, 'controlled material access route must include the miniapp session header');
assert.doesNotMatch(pageComponentSource, /uni\.login|wx\.login|getUserProfile|getMiniappSessionContext|createMiniappSessionHeader|MINIAPP_SESSION_USER_ID_HEADER|MP_MINIAPP_SESSION_USER_ID|VITE_MP_SESSION_USER_ID|x-miniapp-session-user-id|sessionKey|openId|unionId|loginCode|authCode|jsCode/i, 'future real session provider swaps must not add login, header, or session provider details to pages and components');
assert.doesNotMatch(businessMapperSource, /uni\.login|wx\.login|sessionKey|openId|unionId|loginCode|authCode|jsCode|MINIAPP_SESSION_USER_ID_HEADER|MP_MINIAPP_SESSION_USER_ID|VITE_MP_SESSION_USER_ID|x-miniapp-session-user-id/i, 'business adapters and mappers must not own real login provider secrets or temporary session constants');
assert.doesNotMatch(pageComponentSource, /uploadToken|upload token|ossSecret|OSS secret|accessKey|accessSecret|secretKey|authorization|bearer/i, 'miniapp pages and components must not hold upload tokens, OSS secrets, or authorization details');
assert.doesNotMatch(businessMapperSource, /uploadToken|upload token|ossSecret|OSS secret|accessKey|accessSecret|secretKey|authorization|bearer/i, 'miniapp business adapters and mappers must not treat upload tokens, OSS secrets, or authorization details as candidate business state');
assert.doesNotMatch(businessMapperSource, /signedUrl|objectKey|bucket|internalPath|storageRef|uploadToken|OSS secret|ossSecret|accessKey|accessSecret|secretKey/i, 'business mappers must not treat material provider secrets or storage coordinates as candidate business state');
assert.doesNotMatch(pageComponentSource, /signedUrl|objectKey|bucket|internalPath|storageRef|uploadToken|OSS secret|ossSecret|accessKey|accessSecret|secretKey|upload token/i, 'pages and components must not hold material provider secrets, upload tokens, or storage coordinates');
assert.doesNotMatch(pageComponentSource, /statusCode\s*===\s*40[13]|case\s+40[13]|response\.statusCode|resolveMpRequestErrorTitle|permissionCode|权限码|RBAC|菜单权限|按钮权限/i, 'pages and components must not add auth status, permission code, or RBAC branching when session provider is replaced');
assert.doesNotMatch(pageComponentSource, /diagnostics|runtimeEnforced|productionReady|dataScope|gapMatrix|permissionCode|roles\b|userRole|adminRole|companyRole|platformRole/i, 'miniapp pages and components must not consume RBAC diagnostics, runtime gap matrix, data scope, roles, or permission codes');
assert.doesNotMatch(pageComponentSource, /scopedRead|reviewerScope|reviewerDataScope|availableActions|disabledReason/i, 'miniapp pages and components must not consume scoped RBAC action or reviewer fields');
assert.doesNotMatch(businessMapperSource, /scopedRead|reviewerScope|reviewerDataScope|availableActions|disabledReason/i, 'miniapp business adapters and mappers must not treat scoped RBAC fields as candidate business state');
assert.doesNotMatch(pageComponentSource, /policySource|realPermissionSource|auditLog|audit-log|auditDiagnostics|blockerCounts|permissions|roles|dataScope|availableActions|disabledReason/i, 'miniapp pages and components must not consume platform RBAC policy source or audit-log diagnostics');
assert.doesNotMatch(businessMapperSource, /policySource|realPermissionSource|auditLog|audit-log|auditDiagnostics|blockerCounts|permissions|roles|dataScope|availableActions|disabledReason/i, 'miniapp business mappers must not consume platform RBAC policy source or audit-log diagnostics');
assert.doesNotMatch(businessMapperSource, /auditEvidence|auditLog|audit-log|diagnostics|materialSession|uploadSession|signedUrl|objectKey|bucket|internalPath|uploadToken/i, 'miniapp business mappers must not model material audit evidence, upload sessions, or storage coordinates');
assert.match(sessionAdapterConsumerSource, /createMiniappSessionHeader[\s\S]*createMiniappSessionHeader[\s\S]*createMiniappSessionHeader[\s\S]*getMiniappSessionContext/, 'resume, application, interview, disability certification, and material view adapters must keep consuming session context through adapter seams');
assert.doesNotMatch(displaySources, /\/api\/v1|uni\.request|x-miniapp-session-user-id|MP_MINIAPP_SESSION_USER_ID|createMiniappSessionHeader|getMiniappSessionContext|miniappSessionUserId|\buserId\b|raw backend/i, 'miniapp pages must not own API paths, session/header constants, backend wording, or raw user identifiers');
assert.match(certificationPageSource, /uni\.chooseImage\(\{[\s\S]*sourceType:\s*\[['"]album['"], ['"]camera['"]\][\s\S]*uni\.previewImage/, 'certification page may only provide local certificate image selection and preview before the production upload seam is ready');
assert.doesNotMatch(certificationPageSource, /uni\.downloadFile|uni\.uploadFile|uni\.request|mpRequest|\/api\/v1/, 'certification page must not own material download, upload, request, or API path wiring');
assert.doesNotMatch(pageComponentSource, /permission(Code|s)?|roles|RBAC|rbac|adminPermission|companyPermission|platformPermission|hasPermission|canAccess|menuPermission|buttonPermission|权限码|菜单权限|按钮权限/, 'miniapp pages and components must not consume RBAC roles, permission codes, menu permissions, or button permissions');
assert.doesNotMatch(pageComponentSource, /admin(Role|Permission|Rbac)|company(Role|Permission|Rbac)|platform(Role|Permission|Rbac)|permission[\s\S]{0,80}(admin|platform|company)/i, 'miniapp pages and components must not branch on admin, platform, or company permission concepts');
assert.doesNotMatch(displayUserCopy, /session|header|userId|token|raw backend|backend|error stack|stack|登录态|权限码|RBAC|adapter|后台|内部字段|无权限|未登录/i, 'miniapp user-facing copy must not expose session, header, permission, adapter, backend, or auth engineering wording');
assert.doesNotMatch(displayUserCopy, /uploadToken|upload token|OSS|ossSecret|accessKey|accessSecret|secretKey|上传令牌|上传密钥|材料上传成功|生产完成|正式上传已接入/i, 'miniapp user-facing copy must not expose upload tokens, OSS secrets, fake material success, or production completion wording');
assert.doesNotMatch(displayUserCopy, /dev upload|dev session|fallback|真实微信登录已接入|正式登录已接入|真实材料服务已接入|OSS 已接入|生产上传成功/i, 'miniapp user-facing copy must not present dev seams, fallback, real login, or material provider readiness as production completion');
assert.doesNotMatch(displayUserCopy, /智能推荐|推荐算法|生产求职期望闭环|求职期望已完成|全量匹配已完成|保存成功|提交成功/i, 'job expectation user-facing copy must not claim recommendation, production closeout, or fake save success');
assert.doesNotMatch(publishedJobSource, /mock[\s\S]{0,16}(已上架|已发布|真实职位)|fallback[\s\S]{0,16}(已上架|已发布|真实职位)|兜底[\s\S]{0,16}(已上架|已发布|真实职位)|模拟[\s\S]{0,16}(已上架|已发布|真实职位)/i, 'published job list/detail seams must not present mock or fallback copy as enterprise-published real jobs');
assert.doesNotMatch(publishedJobSource, /publicationState[\s\S]{0,48}(已上架|已发布|可投递)|approved[\s\S]{0,48}(已上架|已发布|可投递)|offline[\s\S]{0,48}(已上架|已发布|可投递)/i, 'published job list/detail seams must not infer published-job success copy directly from local publication-state fields');
assert.match(publishedJobSource, /RuntimeState v-if="runtimeCopy"[\s\S]*<template v-else>[\s\S]*<JobCard v-for="job in jobs"/, 'job list runtime handling must keep runtime state and job cards mutually exclusive');
assert.doesNotMatch(publishedJobSource, /职位列表暂时加载失败[\s\S]{0,120}(已上架|已发布|可投递)|职位信息暂不可用[\s\S]{0,120}(已上架|已发布|可投递)/i, 'job runtime error or unavailable branches must not render real-job success cues');
assert.match(publishedJobSource, /loadJobDetailWithState[\s\S]*source:\s*['"]error['"][\s\S]*职位详情加载失败[\s\S]*actionKind:\s*['"]retry['"]/, 'job detail failure handling must stay inside the adapter seam with safe retry copy');
assert.match(publishedJobSource, /parsePublishedTimestamp[\s\S]*sortRankedJobs[\s\S]*publishedAt[\s\S]*companyId\.localeCompare/, 'published job list seam must keep a stable publishedAt-desc and companyId-desc ranking fallback when API order is unstable');
assert.match(publishedJobSource, /mapMiniappJobListPageResponse[\s\S]*extractPagination[\s\S]*hasMore:/, 'published job list seam must preserve page metadata or hasMore so load-more stops cleanly');
assert.match(publishedJobSource, /onPullDownRefresh[\s\S]*uni\.stopPullDownRefresh\(\)/, 'published job page seam must stop native pull-down refresh after the refresh flow settles');
assert.match(publishedJobSource, /onReachBottom[\s\S]*loadMoreJobs/, 'published job page seam must trigger next-page loading from the reach-bottom lifecycle');
assert.match(publishedJobSource, /refreshFeedbackState[\s\S]*职位已更新/, 'published job page seam must expose a visible refresh feedback state with safe success copy');
assert.match(publishedJobSource, /catch\s*\{[\s\S]*refreshFeedbackState\.value = ['"]idle['"][\s\S]*setRuntimeState\(['"]error['"]\)/, 'published job refresh failure must collapse the feedback slot and keep safe retry/error state without clearing previous cards');
assert.match(publishedJobSource, /jobListRequestVersion[\s\S]*jobListRequestVersion\.value = requestVersion[\s\S]*requestVersion !== jobListRequestVersion\.value/, 'published job page seam must invalidate stale list responses when refresh and load-more overlap');
assert.match(publishedJobSource, /loadMoreJobs[\s\S]*showMockToast\(['"]更多职位加载失败，请稍后重试['"]\)/, 'published job page seam must keep load-more failures as safe toast feedback without clearing existing cards');
assert.match(publishedJobSource, /retryLoadMoreJobs[\s\S]*loadMoreFailed\.value[\s\S]*loadMoreJobs\(\)[\s\S]*重试加载更多/, 'published job page seam must keep load-more retry on the same next-page flow instead of resetting to page 1');
assert.doesNotMatch(publishedJobSource, /activeExpectation|expectations\.find|expectation-scroll|getExpectationAriaLabel/, 'published job list seam must not rely on expectation tabs to drive list ranking or visibility');
assert.doesNotMatch(publishedJobSource, /statusCode|response\.statusCode|raw backend|token|session|header|permissionCode|stack/i, 'job detail runtime seam must not expose raw request metadata or backend details');
assert.doesNotMatch(displayUserCopy, /会话过期|登录过期|401|403|statusCode|raw backend|audit-log|auditLog|diagnostics|policySource|dataScope|availableActions|disabledReason/i, 'miniapp visible auth and material failure copy must stay safe Chinese without status, backend, RBAC, or audit diagnostics wording');
assert.doesNotMatch(displayUserCopy, /请提供 token|登录 token|session 失效|header 缺失|用户 ID|openId|unionId|sessionKey|接口返回|后端异常|堆栈|权限不足|无权限访问/i, 'candidate session failed UX smoke must not expose login provider, request metadata, backend, or permission engineering wording in visible copy');
assert.match(authErrorVisibleCopy, /网络异常，请稍后重试[\s\S]*请重新进入小程序后再试[\s\S]*当前账号暂不能进行此操作/, 'candidate session failed UX smoke must keep default, expired-session, and forbidden copy candidate-facing');
assert.doesNotMatch(pageComponentSource, /statusCode|401|403|permissionCode|raw backend|error stack|response\.statusCode|resolveMpRequestErrorTitle/, 'miniapp pages and components must not inspect auth status codes or request error mapper details');
assert.doesNotMatch(authErrorVisibleCopy, /statusCode|401|403|session|sessionKey|openId|unionId|loginCode|authCode|jsCode|header|userId|token|permissionCode|role\b|diagnostics|runtimeEnforced|productionReady|scope|scopedRead|reviewerScope|reviewerDataScope|dataScope|availableActions|disabledReason|gapMatrix|raw backend|backend|error stack|stack|登录态|权限码|RBAC|adapter|接口|API|DTO|fallback|mock/i, 'resume, application, interview, disability certification, and request error visible copy must stay candidate-facing without login or scoped RBAC runtime gap wording');
assert.doesNotMatch(
  mvpRuntimeBoundarySource,
  /全量完成|完整模块|模块已完成|完整生产能力|生产闭环|全流程闭环|正式登录已接入|真实微信登录已接入|真实材料服务已接入|正式上传已接入|dev upload|dev header|dev session|fixture 成功|fallback 成功|mock 成功|兜底成功|模拟成功/i,
  'miniapp runtime source must not claim fixture, fallback, dev seams, or partial action slices as complete production capabilities',
);
assert.match(jobExpectationPageSource, /createJobExpectationEditorViewModel/, 'job expectation page must read fields through the adapter seam');
assert.match(jobExpectationPageSource, /showUnavailableToast[\s\S]*viewModel\.addAction[\s\S]*item\.editAction[\s\S]*viewModel\.salaryMode[\s\S]*viewModel\.boundaryRules/, 'job expectation edit guard must keep validation hints and disabled actions as adapter-driven readiness seams');
assert.doesNotMatch(jobExpectationPageSource, /uni\.request|mpRequest|\/api\/v1|statusCode|401|403|permissionCode|RBAC|dataScope|availableActions|disabledReason|auditLog|diagnostics/i, 'job expectation page must not direct-connect API, auth status codes, platform RBAC, or audit diagnostics');
assert.match(jobExpectationAdapterSource, /addAction[\s\S]*已达 3 条上限，新增能力接入后再开放[\s\S]*至少保留 1 条[\s\S]*超过数量上限[\s\S]*工作城市、期望职位、薪资要求必须有文字提示[\s\S]*薪资面议需要稳定字段契约/, 'job expectation edit guard must keep min-one, max-three, required-field, and negotiable boundaries as copy-only view model rules');
assert.doesNotMatch(jobExpectationAdapterSource, /uni\.request|mpRequest|\/api\/v1|permissionCode|permissions|roles|dataScope|availableActions|disabledReason|auditLog|diagnostics|智能推荐|推荐算法|生产闭环|保存成功|提交成功/i, 'job expectation adapter seam must not consume platform RBAC, diagnostics, recommendation, or fake persistence success');
assert.doesNotMatch(
  mvpRuntimeBoundarySource,
  /platformLead|leadPool|scopedRead|reviewerScope|reviewerDataScope|availableActions|disabledReason|dataScope|gapMatrix/,
  'miniapp MVP runtime source must not consume platform lead pool or enterprise scoped RBAC fields',
);

console.info('miniapp request boundary verification passed');
