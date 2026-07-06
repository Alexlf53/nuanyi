import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

function countMatches(source: string, pattern: RegExp) {
  return source.match(pattern)?.length ?? 0;
}

const profilePageSource = readSource('src/pages/profile/index.vue');
const profileCertificationEntrySource = readSource('src/components/profile/ProfileCertificationEntry.vue');
const certificationStatusHeroSource = readSource('src/components/certification/CertificationStatusHero.vue');
const certificationProgressPanelSource = readSource('src/components/certification/CertificationProgressPanel.vue');
const certificationCapabilityGapsSource = readSource('src/components/certification/CertificationCapabilityGaps.vue');
const certificationMaterialStatePanelSource = readSource('src/components/certification/CertificationMaterialStatePanel.vue');
const safeMaterialPreviewSource = readSource('src/components/certification/SafeMaterialPreview.vue');
const disabilityCertificationPageSource = readSource('src/pages/certification/disability.vue');
const resumePageSource = readSource('src/pages/resume/index.vue');
const applicationCheckSource = readSource('src/pages/applications/check.vue');
const pagesJsonSource = readSource('src/pages.json');
const navigationSource = readSource('src/adapters/mp-navigation.ts');
const profileAdapterSource = readSource('src/adapters/profile-adapter.ts');
const disabilityCertificationAdapterSource = readSource('src/adapters/disability-certification-adapter.ts');
const disabilityCertificationApiSource = readSource('src/adapters/miniapp-disability-certification-api.ts');
const disabilityCertificationMapperSource = readSource('src/adapters/miniapp-disability-certification-mapper.ts');
const disabilityCertificationMaterialViewSource = readSource('src/adapters/disability-certification-material-view.ts');
const miniappMaterialProviderSource = readSource('src/adapters/miniapp-material-provider.ts');
const disabilityCertificationUploadAdapterSource = readSource('src/adapters/disability-certification-upload-adapter.ts');
const disabilityCertificationUploadFlowSource = readSource('src/adapters/disability-certification-upload-flow.ts');
const miniappSessionSource = readSource('src/adapters/miniapp-session.ts');
const disabilityCertificationFixtureSource = readSource('src/adapters/fixtures/disability-certification.fixture.ts');
const modelSource = readSource('src/types/models.ts');
const profileFixtureSource = readSource('src/adapters/fixtures/profile.fixture.ts');
const jobFlowFixtureSource = readSource('src/adapters/fixtures/job-flow.fixture.ts');
const messageFixtureSource = readSource('src/adapters/fixtures/messages.fixture.ts');
const resumeMapperSource = readSource('src/adapters/miniapp-resume-mapper.ts');
const resumeApiSource = readSource('src/adapters/miniapp-resume-api.ts');
const mpAdapterSource = readSource('src/adapters/mp-adapter.ts');
const {
  createMiniappMaterialAccessRequest,
  mapSyncedMaterialToCertificateMaterialView
} = await import('../src/adapters/disability-certification-material-view.ts');
const {
  MINIAPP_MATERIAL_PROVIDER_UNAVAILABLE_TITLE,
  createMiniappMaterialProviderFailureFeedback
} = await import('../src/adapters/miniapp-material-provider.ts');

const displaySources = [
  profilePageSource,
  profileCertificationEntrySource,
  resumePageSource,
  applicationCheckSource,
  disabilityCertificationPageSource,
  certificationStatusHeroSource,
  certificationProgressPanelSource,
  certificationCapabilityGapsSource,
  certificationMaterialStatePanelSource,
  safeMaterialPreviewSource,
  profileFixtureSource,
  jobFlowFixtureSource,
  messageFixtureSource
].join('\n');
const adapterSources = [
  resumeMapperSource,
  resumeApiSource,
  mpAdapterSource,
  navigationSource,
  profileAdapterSource,
  disabilityCertificationAdapterSource,
  disabilityCertificationUploadFlowSource,
  disabilityCertificationApiSource,
  disabilityCertificationUploadAdapterSource,
  disabilityCertificationMapperSource,
  disabilityCertificationFixtureSource
].join('\n');
const miniappSourceWithoutCertificationApi = [
  displaySources,
  resumeMapperSource,
  resumeApiSource,
  mpAdapterSource,
  navigationSource,
  profileAdapterSource,
  disabilityCertificationAdapterSource,
  disabilityCertificationUploadFlowSource,
  disabilityCertificationUploadAdapterSource,
  disabilityCertificationMapperSource,
  disabilityCertificationFixtureSource
].join('\n');
const candidateVisibleCertificationSources = [
  disabilityCertificationPageSource,
  certificationStatusHeroSource,
  certificationProgressPanelSource,
  certificationCapabilityGapsSource,
  certificationMaterialStatePanelSource,
  safeMaterialPreviewSource,
  profilePageSource,
  profileCertificationEntrySource,
  disabilityCertificationAdapterSource,
  disabilityCertificationUploadAdapterSource,
  disabilityCertificationMapperSource,
  disabilityCertificationFixtureSource,
  modelSource
].join('\n');
const certificationRuntimeCopySources = [
  disabilityCertificationPageSource,
  disabilityCertificationFixtureSource
].join('\n');
const certificationMaterialDisplaySources = [
  disabilityCertificationPageSource,
  safeMaterialPreviewSource,
  certificationMaterialStatePanelSource
].join('\n');
const certificationReadinessDisplaySources = [
  disabilityCertificationPageSource,
  safeMaterialPreviewSource,
  certificationMaterialStatePanelSource,
  applicationCheckSource,
  profileCertificationEntrySource,
  jobFlowFixtureSource
].join('\n');
const certificationEntrySurfaces = [
  profilePageSource,
  profileCertificationEntrySource,
  applicationCheckSource,
  jobFlowFixtureSource,
  messageFixtureSource
].join('\n');
const resubmitReadinessRuntimeSources = [
  disabilityCertificationPageSource,
  certificationStatusHeroSource,
  certificationProgressPanelSource,
  certificationCapabilityGapsSource,
  certificationMaterialStatePanelSource,
  safeMaterialPreviewSource,
  profilePageSource,
  profileCertificationEntrySource,
  applicationCheckSource
].join('\n');
const resubmitContractSources = [
  disabilityCertificationAdapterSource,
  disabilityCertificationMapperSource,
  disabilityCertificationFixtureSource,
  modelSource
].join('\n');

assert.match(profileFixtureSource, /认证资料待完善/, 'profile must keep disability certification as user-facing pending entry copy');
assert.match(profileFixtureSource, /用于后续投递前置校验和平台材料核验/, 'profile entry must explain candidate-side certification value');
assert.match(profileFixtureSource, /type: ['"]disabilityCertification['"]/, 'profile entry must navigate to the shared pending certification page');
assert.match(jobFlowFixtureSource, /材料与审核状态待平台能力支持/, 'application precheck fixture must not imply real certification status');
assert.match(jobFlowFixtureSource, /type: ['"]disabilityCertification['"]/, 'application precheck fixture must reuse the pending certification page');
assert.match(messageFixtureSource, /暂不展示审核进度/, 'message fixture must explain that certification progress is not connected yet');
assert.match(messageFixtureSource, /type: ['"]disabilityCertification['"]/, 'message fixture must reuse the pending certification page');
assert.match(pagesJsonSource, /pages\/certification\/disability/, 'miniapp must register the pending disability certification page');
assert.match(navigationSource, /case ['"]disabilityCertification['"][\s\S]*pages\/certification\/disability/, 'navigation facade must own disability certification route mapping');
assert.match(applicationCheckSource, /资料准备[\s\S]*data\.items[\s\S]*handleCheckItemAction\(item\)/, 'application precheck page must render the preparation section from adapter data');
assert.match(applicationCheckSource, /function handleCheckItemAction\(item: ApplicationCheckItem\)[\s\S]*runMockNavigation\(item\.mockAction\)/, 'application precheck certification entry must dispatch fixture navigation targets through facade');
assert.doesNotMatch(certificationEntrySurfaces, /pages\/certification\/disability|uni\.navigateTo\(\{\s*url:\s*['"]\/pages\/certification\/disability['"]/, 'profile, precheck, and message certification entry surfaces must not hardcode certification page paths outside navigation facade');
assert.match(disabilityCertificationAdapterSource, /loadDisabilityCertificationView[\s\S]*submitDisabilityCertification/, 'disability certification adapter must expose read and submit seams');
assert.match(disabilityCertificationAdapterSource, /fetchMiniappDisabilityCertification[\s\S]*submitMiniappDisabilityCertification/, 'disability certification adapter must delegate API seams');
assert.match(disabilityCertificationAdapterSource, /hasSubmittableDisabilityCertificationMaterials[\s\S]*createDisabilityCertificationSubmitUnavailableResult/, 'submit facade must delegate material readiness to upload seam before posting');
assert.match(disabilityCertificationAdapterSource, /secondaryStateActionToastById[\s\S]*pending_review[\s\S]*approved[\s\S]*getDisabilityCertificationStateActionFeedback[\s\S]*secondaryStateActionToastById/, 'certification adapter must own state action feedback policy');
assert.match(disabilityCertificationUploadFlowSource, /prepareDisabilityCertificationMaterialUpload[\s\S]*prepareMiniappDisabilityCertificationUpload[\s\S]*uploadPreparedDisabilityCertificationMaterial/, 'upload flow seam must own upload preparation and dev upload handoff before submit');
assert.match(disabilityCertificationUploadFlowSource, /uploadMethod[\s\S]*POST[\s\S]*headers[\s\S]*maxFileSizeBytes[\s\S]*allowedMimeTypes/, 'upload flow seam must consume upload preparation method, headers, and limits from API contract');
assert.match(disabilityCertificationUploadFlowSource, /prepared\.uploadToken[\s\S]*prepared\.headers[\s\S]*uploadPreparedDisabilityCertificationMaterial/, 'upload token readiness must stay inside the upload flow seam before dev upload handoff');
assert.match(disabilityCertificationUploadFlowSource, /MiniappMaterialUploadPreparationProviderContract[\s\S]*prepared[\s\S]*uploadPreparedDisabilityCertificationMaterial/, 'real material provider seam pack must type upload preparation through the material provider contract before dev upload handoff');
assert.doesNotMatch(disabilityCertificationUploadFlowSource, /uni\.uploadFile|OSS secret|ossSecret|accessKey|accessSecret|secretKey|signedUrl|objectKey|bucket|internalPath|storageRef|正式上传已接入|真实材料服务已接入/, 'upload flow seam must not own OSS secrets, storage coordinates, or production provider completion copy');
assert.match(miniappMaterialProviderSource, /MiniappMaterialProviderContract[\s\S]*prepareUpload\(\)[\s\S]*createAccessRequest\(materialId: string\)/, 'real material provider seam pack must expose upload and access provider contracts in the provider seam');
assert.match(miniappMaterialProviderSource, /MiniappMaterialUploadPreparationProviderContract[\s\S]*providerSource: ['"]dev-upload['"] \| ['"]provider-upload['"][\s\S]*uploadMethod: ['"]POST['"][\s\S]*uploadUrl[\s\S]*uploadToken\?[\s\S]*headers[\s\S]*maxFileSizeBytes[\s\S]*allowedMimeTypes/, 'real material provider seam pack must model upload preparation token, headers, and limits inside the provider seam');
assert.match(miniappMaterialProviderSource, /MiniappMaterialProviderStorageBoundary[\s\S]*signedUrl\?[\s\S]*objectKey\?[\s\S]*bucket\?[\s\S]*internalPath\?/, 'real material provider seam pack must keep storage coordinate names only in the provider boundary type');
assert.match(miniappMaterialProviderSource, /MiniappMaterialProviderAuditBoundary[\s\S]*auditLog\?[\s\S]*diagnostics\?/, 'real material provider seam pack must keep audit evidence names only in the provider boundary type');
assert.doesNotMatch(miniappMaterialProviderSource, /uni\.uploadFile|wx\.uploadFile|OSS secret|ossSecret|accessKey|accessSecret|secretKey|生产上传成功|正式上传已接入|真实材料服务已接入|OSS 已接入/i, 'real material provider seam pack must not connect real upload or OSS secrets inside the current provider contract');
assert.match(miniappMaterialProviderSource, /createMiniappMaterialProviderFailureFeedback[\s\S]*assertMaterialProviderBoundary\(input\)[\s\S]*MINIAPP_MATERIAL_PROVIDER_UNAVAILABLE_TITLE/, 'material provider runtime failure smoke must map provider failure input to safe unavailable copy inside the provider seam');
assert.deepEqual(
  createMiniappMaterialProviderFailureFeedback({
    signedUrl: 'https://internal.example/material',
    objectKey: 'private/material-1',
    bucket: 'private-bucket',
    internalPath: '/internal/material-1',
    auditLog: 'audit-log-1',
    diagnostics: 'provider timeout'
  }),
  {
    available: false,
    title: MINIAPP_MATERIAL_PROVIDER_UNAVAILABLE_TITLE
  },
  'material provider runtime failure/access smoke must not echo storage coordinates or audit diagnostics',
);
assert.match(disabilityCertificationUploadAdapterSource, /export function isDisabilityCertificationMaterialUploadEnabled/, 'real material upload readiness must be owned by the upload adapter seam');
assert.match(disabilityCertificationUploadAdapterSource, /export function createSafeDisabilityCertificationMaterialViews/, 'real material upload display must be mapped through the upload adapter seam');
assert.match(disabilityCertificationUploadAdapterSource, /export function createPendingDisabilityCertificationMaterialViews/, 'pending material display must stay inside the upload adapter seam');
assert.match(disabilityCertificationUploadAdapterSource, /export function hasSubmittableDisabilityCertificationMaterials/, 'submit material readiness must stay inside the upload adapter seam');
assert.match(disabilityCertificationUploadAdapterSource, /uploadUnavailableText = ['"]请稍后再试['"]/, 'upload seam must provide user-facing unavailable copy');
assert.match(disabilityCertificationUploadAdapterSource, /uploadPendingAvailabilityText = ['"]可准备材料['"][\s\S]*uploadPendingFutureText = ['"]准备后仍需确认提交['"]/, 'upload seam must own pending material availability and confirmation copy');
assert.match(disabilityCertificationUploadAdapterSource, /hasSubmittableDisabilityCertificationMaterials[\s\S]*data\?\.materials[\s\S]*hasVisibleMaterialIdentity/, 'upload seam must require prepared submit material metadata before submission is allowed');
assert.doesNotMatch(disabilityCertificationUploadAdapterSource, /uploadToken|signedUrl|objectKey|bucket|internalPath|auditLog|diagnostics|statusCode|raw backend|生产上传成功|正式上传已接入|真实材料服务已接入/i, 'material upload failed UX smoke must keep provider internals, audit diagnostics, and production completion copy out of upload adapter view state');
assert.match(disabilityCertificationMaterialViewSource, /mapSyncedMaterialToCertificateMaterialView[\s\S]*fileName[\s\S]*fileSize[\s\S]*uploadedAt/, 'upload seam must expose only candidate-visible material summary fields');
assert.doesNotMatch(disabilityCertificationMaterialViewSource, /fileUrl|uploadToken|signedUrl|objectKey|bucket|internalPath|storageRef|OSS secret|ossSecret|accessKey|accessSecret|secretKey|authorization|bearer/i, 'material view provider seam must expose only safe summary fields and controlled request metadata');
assert.doesNotMatch(disabilityCertificationMaterialViewSource, /auditLog|audit-log|auditEvidence|diagnostics|reviewLog|operatorId|actorId/i, 'material view model seam must not expose audit-log evidence or platform actor diagnostics');
assert.match(disabilityCertificationMaterialViewSource, /createMiniappMaterialAccessRequest[\s\S]*\/api\/v1\/materials\/\$\{encodeURIComponent\(material\.materialId\)\}\/miniapp[\s\S]*x-miniapp-session-user-id/, 'material provider adapter smoke must build controlled material access route with session header inside the seam');
assert.match(disabilityCertificationMaterialViewSource, /MiniappSafeDisabilityMaterialSummary[\s\S]*materialId[\s\S]*fileName[\s\S]*fileSize\?[\s\S]*uploadedAt/, 'real material provider production readiness delta must keep public material summary limited to id, file name, size, and uploaded-at fields');
assert.doesNotMatch(disabilityCertificationMaterialViewSource, /真实材料服务已接入|正式材料服务已接入|OSS 已接入|材料审计已完成|audit-log 已接入|生产材料查看已完成/i, 'real material provider production readiness delta must not claim provider, OSS, or audit-log production completion in material view seam');
{
  const sampleMaterialViews = mapSyncedMaterialToCertificateMaterialView([
    { id: 'certificate-number', label: '残疾证号', description: '用于平台核验证件信息，真实提交前会按规则脱敏展示。' },
    { id: 'disability-type', label: '残疾类别', description: '用于说明证件类别，后续按统一字典选择。' },
    { id: 'disability-level', label: '残疾等级', description: '用于说明证件等级，后续按统一字典选择。' },
    { id: 'certificate-material', label: '证件照片/材料', description: '用于上传证件材料；当前上传功能准备中，不保存本地材料地址。' }
  ], {
    materialId: 'application-1-material-1',
    fileName: 'disability-certificate.png',
    fileSize: 2048,
    uploadedAt: '2026-07-05T12:00:00.000Z'
  });
  const certificateMaterialView = sampleMaterialViews.find((item) => item.id === 'certificate-material');
  const certificateNumberView = sampleMaterialViews.find((item) => item.id === 'certificate-number');
  const materialAccessRequest = createMiniappMaterialAccessRequest(certificateMaterialView!, {
    baseUrl: 'http://127.0.0.1:3001',
    miniappSessionUserId: 'user-disability-1'
  });

  assert.equal(certificateMaterialView?.actionKind, 'view_material', 'API material instance id should map to certificate-material safe view action');
  assert.equal(certificateMaterialView?.materialId, 'application-1-material-1', 'safe view action should preserve public materialId only');
  assert.match(certificateMaterialView?.description ?? '', /disability-certificate\.png[\s\S]*大小：2KB[\s\S]*上传时间：2026-07-05T12:00:00\.000Z/, 'safe view description should expose file name, size, and upload time only');
  assert.equal(certificateNumberView?.actionKind, 'prepare_upload', 'non-file requirement slots must not be faked as synced file materials');
  assert.deepEqual(
    materialAccessRequest,
    {
      url: 'http://127.0.0.1:3001/api/v1/materials/application-1-material-1/miniapp',
      header: {
        'x-miniapp-session-user-id': 'user-disability-1'
      }
    },
    'safe material view should build the controlled miniapp material access request with session header',
  );
}
assert.match(disabilityCertificationUploadAdapterSource, /actionText: ['"]选择材料['"][\s\S]*actionDisabled:[\s\S]*isDisabilityCertificationMaterialUploadEnabled/, 'upload seam must own disabled choose-material action state');
assert.match(disabilityCertificationUploadAdapterSource, /createMaterialAccessRequest[\s\S]*getMiniappSessionContext[\s\S]*createMiniappMaterialAccessRequest/, 'real material provider production readiness delta must keep material access session lookup inside the adapter seam');
assert.doesNotMatch(disabilityCertificationUploadAdapterSource, /uni\.uploadFile|uploadToken|signedUrl|objectKey|bucket|internalPath|auditLog|diagnostics|真实材料服务已接入|正式上传已接入|生产上传成功/i, 'real material provider production readiness delta must keep upload provider internals and production completion copy out of upload adapter view state');
assert.match(disabilityCertificationMaterialViewSource, /actionText: ['"]查看材料['"][\s\S]*actionKind: ['"]view_material['"]/, 'upload seam must own safe material view action state');
assert.match(disabilityCertificationAdapterSource, /createMaterialAccessRequest[\s\S]*type: ['"]view-material['"][\s\S]*request/, 'adapter facade must return a material access request for view actions');
assert.match(disabilityCertificationAdapterSource, /type: ['"]toast['"][\s\S]*材料查看暂不可用/, 'material access unavailable branch must use safe candidate-facing Chinese copy');
assert.match(disabilityCertificationAdapterSource, /prepareDisabilityCertificationMaterialUpload[\s\S]*type: ['"]material-prepared['"][\s\S]*材料已准备，请确认后提交/, 'material upload provider adapter smoke must keep prepared-material copy on the adapter success branch');
assert.match(disabilityCertificationAdapterSource, /handleDisabilityCertificationMaterialAction[\s\S]*actionKind === ['"]view_material['"][\s\S]*createMaterialAccessRequest\(material\)[\s\S]*actionKind !== ['"]prepare_upload['"][\s\S]*type: ['"]toast['"][\s\S]*prepareDisabilityCertificationMaterialUpload\(material\)/, 'material runtime smoke must route view, unavailable, and prepare-upload actions through the adapter seam');
assert.match(disabilityCertificationAdapterSource, /catch \(error\)[\s\S]*error instanceof Error \? error\.message : material\.actionUnavailableText/, 'material upload failed UX smoke must keep upload failure copy behind adapter fallback mapping');
assert.doesNotMatch(disabilityCertificationAdapterSource, /statusCode|response\.|raw backend|uploadToken|signedUrl|objectKey|bucket|internalPath|auditLog|diagnostics/i, 'material runtime smoke must keep request status, provider internals, and audit diagnostics out of the adapter action feedback');
assert.doesNotMatch(disabilityCertificationAdapterSource, /生产上传成功|正式上传已接入|真实材料服务已接入|OSS 已接入|audit-log 已接入|材料审计已完成/, 'material upload and access adapter must not present provider readiness as production completion');
assert.match(disabilityCertificationPageSource, /uni\.downloadFile\(\{[\s\S]*url: feedback\.request\.url[\s\S]*header: feedback\.request\.header/, 'certification page must use adapter-provided material access request including header');
assert.match(disabilityCertificationPageSource, /fail:\s*\(\)\s*=>[\s\S]*材料查看暂不可用/, 'material view download failure must stay as safe Chinese unavailable copy');
assert.match(disabilityCertificationPageSource, /feedback\.type === ['"]material-prepared['"][\s\S]*requiredMaterials: view\.value\.requiredMaterials\.map[\s\S]*submitUnavailableText: ['"]待补齐资料['"]/, 'material runtime smoke must update prepared material view state without presenting production upload success');
assert.doesNotMatch(disabilityCertificationPageSource, /会话过期|登录过期|401|403|statusCode|session|token|raw backend|error stack|auditLog|diagnostics/i, 'material view page failure and expired-state copy must not expose auth, backend, or audit diagnostics wording');
assert.doesNotMatch(certificationReadinessDisplaySources, /材料过期|查看地址过期|上传 token|上传令牌|签名地址|内部路径|对象存储|审计日志|诊断信息|后端返回|接口错误|生产上传成功/i, 'material view and upload failed UX smoke must keep expired or unavailable material copy safe and non-engineering');
assert.doesNotMatch(disabilityCertificationPageSource, /auditLog|audit-log|auditEvidence|diagnostics|uploadToken|signedUrl|objectKey|bucket|internalPath|materialSession|uploadSession/i, 'certification page must not own material audit evidence, provider sessions, or storage coordinates');
assert.doesNotMatch(disabilityCertificationPageSource, /x-miniapp-session-user-id|MP_MINIAPP_SESSION_USER_ID|miniappSessionUserId/, 'certification page must not own material access session header details');
assert.doesNotMatch(disabilityCertificationPageSource, /uploadToken|signedUrl|objectKey|bucket|internalPath|storageRef|OSS secret|ossSecret|accessKey|accessSecret|secretKey|生产上传成功|真实材料服务已接入/i, 'certification page must not own material provider secrets, storage fields, or production provider completion copy');
assert.doesNotMatch(certificationReadinessDisplaySources, /uploadToken|upload token|OSS|ossSecret|accessKey|accessSecret|secretKey|authorization|bearer|上传令牌|上传密钥|材料访问已生产闭环|材料审计已完成|audit-log 已接入/, 'certification pages and material display surfaces must not expose upload tokens, OSS secrets, authorization details, or provider/audit production completion copy');
assert.match(disabilityCertificationUploadAdapterSource, /createPendingDisabilityCertificationMaterialViews[\s\S]*stateText: ['"]待上传['"]/, 'upload seam must keep pending material views as not uploaded');
assert.doesNotMatch(`${disabilityCertificationUploadAdapterSource}\n${disabilityCertificationUploadFlowSource}`, /uni\.uploadFile|上传成功|材料上传成功|提交成功|认证成功|已认证/, 'upload seam must not call uni.uploadFile or fake upload/submission success');
assert.match(disabilityCertificationUploadFlowSource, /prepareMiniappDisabilityCertificationUpload[\s\S]*uploadPreparedDisabilityCertificationMaterial[\s\S]*待确认提交/, 'material upload provider adapter smoke must keep upload preparation, dev upload handoff, and submit confirmation boundary explicit');
assert.doesNotMatch(`${disabilityCertificationUploadFlowSource}\n${disabilityCertificationApiSource}`, /OSS secret|ossSecret|accessKey|accessSecret|secretKey|signedUrl|objectKey|bucket|internalPath|auditLog|diagnostics|生产上传成功|正式上传已接入|真实材料服务已接入/i, 'material upload provider smoke must not leak OSS/provider/audit internals or production completion copy through upload seams');
assert.match(safeMaterialPreviewSource, /DisabilityCertificationPendingViewModel\['requiredMaterials'\]/, 'safe material preview must consume the safe material view model only');
assert.match(safeMaterialPreviewSource, /item\.label[\s\S]*item\.description[\s\S]*CertificationMaterialStatePanel[\s\S]*:material="item"/, 'safe material preview must delegate material state and actions to the safe state panel');
assert.match(safeMaterialPreviewSource, /defineEmits[\s\S]*material-action[\s\S]*handleStatePanelAction[\s\S]*emit\(['"]material-action['"], material\)/, 'safe material preview must forward safe material action view model instead of opening upload locally');
assert.match(certificationMaterialStatePanelSource, /material\.stateText[\s\S]*material\.availabilityText[\s\S]*material\.futureText[\s\S]*material\.actionText/, 'material state panel must render state, availability, future-use copy, and action text from adapter view model');
assert.match(certificationMaterialStatePanelSource, /emit\(['"]action['"], material\)/, 'material state panel must emit the adapter-provided safe material action view model only');
assert.doesNotMatch(safeMaterialPreviewSource, /fileUrl|href|url|objectKey|bucket|signedUrl|signedURL|signed|secret|internalPath|internal|storageRef|audit|reviewer|operator|uni\.uploadFile|uni\.request|mpRequest|\/api\/v1/, 'safe material preview must not render internal file URLs, storage references, platform fields, or request seams');
assert.doesNotMatch(certificationMaterialStatePanelSource, /fileUrl|href|url|objectKey|bucket|signedUrl|signedURL|signed|secret|internalPath|internal|storageRef|audit|reviewer|operator|uni\.uploadFile|uni\.request|mpRequest|\/api\/v1|上传成功|材料上传成功|提交成功|认证成功|已认证/, 'material state panel must not expose file internals, storage references, request seams, or fake success copy');
assert.match(disabilityCertificationApiSource, /fetchMiniappDisabilityCertification[\s\S]*submitMiniappDisabilityCertification/, 'disability certification API seam must exist');
assert.match(disabilityCertificationApiSource, /\/api\/v1\/miniapp\/disability-certification\/current/, 'API client must call the official miniapp disability certification current endpoint');
assert.match(disabilityCertificationApiSource, /\/api\/v1\/miniapp\/disability-certification\/submissions/, 'API client must prepare the official miniapp disability certification submission endpoint');
assert.match(disabilityCertificationApiSource, /\/api\/v1\/miniapp\/disability-certification\/upload-preparations/, 'API client must call the official miniapp disability certification upload preparation endpoint');
assert.match(disabilityCertificationApiSource, /uploadPreparedDisabilityCertificationMaterial[\s\S]*path: prepared\.uploadUrl[\s\S]*method: prepared\.uploadMethod[\s\S]*\.\.\.prepared\.headers/, 'API client must post dev upload through the upload preparation contract');
assert.match(disabilityCertificationApiSource, /if \(!response\.data\?\.fileName \|\| !response\.data\.fileUrl\)[\s\S]*throw new Error\(['"]材料准备失败['"]\)[\s\S]*fileUrl: response\.data\.fileUrl/, 'material runtime smoke may keep public fileUrl only as temporary submit compatibility input after dev upload response validation');
assert.doesNotMatch(disabilityCertificationApiSource, /signedUrl|objectKey|bucket|internalPath|storageRef|auditLog|diagnostics|生产上传成功|正式上传已接入|真实材料服务已接入/i, 'material runtime smoke must not pass provider storage coordinates, audit diagnostics, or production completion copy through the certification API adapter');
assert.doesNotMatch(disabilityCertificationApiSource, /uni\.uploadFile|OSS secret|ossSecret|accessKey|accessSecret|secretKey|真实 OSS|真实材料 provider|生产材料 provider/i, 'real material provider production readiness delta must not connect real uploadFile or OSS/provider secrets in the API adapter');
assert.match(disabilityCertificationApiSource, /createMiniappSessionHeader/, 'API client must consume the centralized temporary miniapp session scope seam');
assert.match(disabilityCertificationApiSource, /catch[\s\S]*认证信息暂时没有同步成功[\s\S]*请检查网络或稍后再试[\s\S]*不会展示平台内部审核状态[\s\S]*不会提交未上传材料/, 'certification runtime smoke must keep current-read fallback copy candidate-facing and non-engineering');
assert.match(miniappSessionSource, /x-miniapp-session-user-id[\s\S]*MP_MINIAPP_SESSION_USER_ID/, 'temporary miniapp session scope header must be centralized in the session seam');
assert.match(disabilityCertificationApiSource, /createDisabilityCertificationSubmitUnavailableResult[\s\S]*material_upload_pending/, 'adapter client must keep submit blocked until prepared material exists');
assert.equal(countMatches(disabilityCertificationApiSource, /\/api\/v1\/miniapp\/disability-certification\//g), 3, 'certification API client must contain only the official current, submissions, and upload preparation endpoints');
assert.doesNotMatch(miniappSourceWithoutCertificationApi, /\/api\/v1\/miniapp\/disability-certification\//, 'official certification endpoints must stay isolated to the miniapp certification API client');
assert.match(disabilityCertificationMapperSource, /import \{ AuditStatus \} from ['"]@nuanyi\/shared-kernel['"]/, 'mapper must use the shared-kernel package entry for audit status values');
assert.match(disabilityCertificationMapperSource, /MiniappDisabilityCertificationStatus[\s\S]*not_submitted[\s\S]*AuditStatus\.PlatformPending[\s\S]*AuditStatus\.Approved[\s\S]*AuditStatus\.Rejected/, 'mapper must consume the shared-kernel miniapp certification statuses');
assert.match(disabilityCertificationMapperSource, /label: dto\.statusMeta\.label[\s\S]*tone: toTone\(dto\.statusMeta\.tone\)[\s\S]*description: dto\.rejectReason/, 'mapper must derive visible status copy from API statusMeta instead of page-local status text');
assert.match(disabilityCertificationMapperSource, /status\.key === ['"]not_submitted['"][\s\S]*尚未提交[\s\S]*不会提交空材料/, 'not_submitted must remain a mapped view state with safe submit-blocking copy');
assert.match(disabilityCertificationMapperSource, /mapMiniappDisabilityCertificationResponse/, 'mapper must own DTO-to-view-model conversion');
assert.match(disabilityCertificationMapperSource, /from ['"]@nuanyi\/shared-kernel['"]/, 'mapper must import shared-kernel disability certification DTOs from the package entry');
assert.match(disabilityCertificationMapperSource, /export type \{[\s\S]*MiniappDisabilityCertificationCurrentDto[\s\S]*SubmitMiniappDisabilityCertificationRequestDto[\s\S]*\} from ['"]@nuanyi\/shared-kernel['"]/, 'mapper must re-export shared-kernel miniapp certification DTOs from the package entry for adapter consumers');
assert.doesNotMatch(disabilityCertificationMapperSource, /\.\.\/\.\.\/\.\.\/\.\.\/packages\/shared-kernel\/src\//, 'mapper must not use deep relative shared-kernel source paths');
assert.doesNotMatch(disabilityCertificationMapperSource, /export\s+(?:type|interface)\s+(MiniappDisabilityCertificationStatus|MiniappDisabilityCertificationStatusMetaDto|MiniappDisabilityCertificationMaterialDto|MiniappDisabilityCertificationCurrentDto|SubmitMiniappDisabilityCertificationMaterialDto|SubmitMiniappDisabilityCertificationRequestDto|MiniappDisabilityCertificationSubmissionResultDto|DisabilityCertificationAuditStatusHistoryDto)\b/, 'mapper must not locally redeclare shared-kernel disability certification DTO names');
assert.doesNotMatch(candidateVisibleCertificationSources, /statusCounts|materialCount|logId|logs:|reviewerId|riskResult|auditTask:|auditTaskId:|operatorId:|actorId:|actorType:|平台审核通过|平台审核驳回|平台管理员/, 'miniapp certification view model and UI must not expose platform audit logs, counts, actors, or internal review task fields');
assert.match(disabilityCertificationFixtureSource, /认证资料提交和审核功能正在准备中/, 'pending fixture must clearly explain certification capability readiness without engineering jargon');
assert.match(disabilityCertificationFixtureSource, /待上传材料包含证件号[\s\S]*不会展示内部文件路径/, 'pending fixture must present material upload as pending preparation, not a system fault');
assert.match(disabilityCertificationFixtureSource, /证件号[\s\S]*残疾类别[\s\S]*残疾等级[\s\S]*证件照片\/材料/, 'pending fixture must list future material categories without enabling upload');
assert.match(disabilityCertificationFixtureSource, /证件号[\s\S]*残疾类别[\s\S]*残疾等级[\s\S]*证件照片\/材料/, 'pending fixture must keep the material categories visible before upload UI lands');
assert.match(disabilityCertificationPageSource, /getDisabilityCertificationPendingView[\s\S]*loadDisabilityCertificationView[\s\S]*handleDisabilityCertificationMaterialAction/, 'pending page must consume adapter view model and material action seams');
assert.doesNotMatch(disabilityCertificationPageSource, /miniapp-disability-certification-api|fetchMiniappDisabilityCertification|submitMiniappDisabilityCertification/, 'certification page must not import or call miniapp certification API seam directly');
assert.doesNotMatch(disabilityCertificationPageSource, /miniapp-disability-certification-mapper|mapMiniappDisabilityCertificationResponse/, 'certification page must not import mapper directly');
assert.match(disabilityCertificationPageSource, /CertificationStatusHero[\s\S]*:view="view"/, 'certification page must compose status hero from adapter view model');
assert.match(disabilityCertificationPageSource, /CertificationProgressPanel[\s\S]*:panels="view\.statePanels"[\s\S]*@primary="handleStatePrimary"[\s\S]*@secondary="handleStateSecondary"/, 'certification page must compose progress section from adapter state panels');
assert.match(disabilityCertificationPageSource, /CertificationCapabilityGaps[\s\S]*:gaps="view\.contractGaps"[\s\S]*:privacy-hint="view\.privacyHint"/, 'certification page must compose capability gaps from adapter view model');
assert.match(certificationStatusHeroSource, /DisabilityCertificationPendingViewModel[\s\S]*view\.status\.label[\s\S]*view\.status\.tone[\s\S]*状态来源：\{\{ view\.status\.sourceText \}\}/, 'status hero must render only adapter view model status copy');
assert.match(certificationProgressPanelSource, /DisabilityCertificationPendingViewModel\['statePanels'\][\s\S]*state\.title[\s\S]*state\.label[\s\S]*state\.description[\s\S]*emit\('primary', state\.id\)[\s\S]*emit\('secondary', state\.id\)/, 'progress panel must render adapter state panels and emit actions only');
assert.match(certificationCapabilityGapsSource, /gaps: string\[\][\s\S]*privacyHint: string[\s\S]*v-for="gap in gaps"[\s\S]*\{\{ privacyHint \}\}/, 'capability gaps must render adapter-provided user-facing gaps and privacy hint');
assert.match(disabilityCertificationMapperSource, /sourceText: ['"]平台同步['"]/, 'mapper must mark real status display as platform sourced');
assert.match(disabilityCertificationMapperSource, /canResubmit[\s\S]*resubmitMessage[\s\S]*actionText[\s\S]*submitUnavailableText/, 'mapper must consume canResubmit and resubmitMessage into adapter view model copy');
assert.doesNotMatch(disabilityCertificationPageSource, /canResubmit|resubmitMessage|AuditStatus\.Rejected/, 'certification page must not infer rejected resubmit eligibility locally');
assert.match(certificationProgressPanelSource, /认证进度[\s\S]*panels/, 'pending page must render certification state containers through the progress panel');
assert.match(disabilityCertificationFixtureSource, /title: ['"]未提交['"][\s\S]*title: ['"]待审核['"][\s\S]*title: ['"]已通过['"][\s\S]*title: ['"]已驳回['"]/, 'fixture must keep the four acceptance state containers');
assert.match(disabilityCertificationMapperSource, /id: ['"]not_submitted['"][\s\S]*id: ['"]pending_review['"][\s\S]*id: ['"]approved['"][\s\S]*id: ['"]rejected['"]/, 'mapper must keep the four acceptance state containers');
assert.match(disabilityCertificationMapperSource, /primaryActionText[\s\S]*secondaryActionText/, 'mapper must provide primary and secondary action copy for certification states');
assert.match(disabilityCertificationPageSource, /handleStatePrimary[\s\S]*handleStateSecondary/, 'certification page must render safe state-level primary and secondary actions');
assert.match(disabilityCertificationPageSource, /getDisabilityCertificationStateActionFeedback[\s\S]*handleStatePrimary[\s\S]*handleStateSecondary/, 'certification page must delegate state action feedback policy to the adapter facade');
assert.doesNotMatch(disabilityCertificationPageSource, /titleMap|pending_review['"][\s\S]*approved|材料摘要(?:来自平台返回|以平台同步为准)/, 'certification page must not keep state action toast policy locally');
assert.match(disabilityCertificationPageSource, /SafeMaterialPreview[\s\S]*:materials="view\.requiredMaterials"/, 'pending page must render safe material preview from adapter view model');
assert.match(disabilityCertificationPageSource, /@material-action="handleMaterialAction"/, 'pending page must listen to safe material preview action events');
assert.match(disabilityCertificationPageSource, /function handleMaterialAction\(material[\s\S]*handleDisabilityCertificationMaterialAction/, 'pending page must delegate material actions to adapter');
assert.match(disabilityCertificationPageSource, /title="待上传材料"/, 'pending page must keep clear material upload pending title');
assert.match(disabilityCertificationPageSource, /上传准备中[\s\S]*不会提交空材料/, 'pending page must keep clear material upload preparation copy');
assert.match(disabilityCertificationFixtureSource, /不会提交空材料、不会生成审核进度/, 'pending fixture must explicitly avoid fake submission or progress');
assert.match(disabilityCertificationMapperSource, /createSafeDisabilityCertificationMaterialViews[\s\S]*待上传材料[\s\S]*不会提交空材料/, 'mapper must use safe upload seam and explain material upload preparation instead of faking submission');
assert.match(disabilityCertificationMapperSource, /材料准备完成前[\s\S]*不会提交空材料/, 'mapper must explain that submit is blocked until prepared materials exist');
assert.match(disabilityCertificationPageSource, /正在同步最新认证状态和材料摘要/, 'certification page loading copy must explain real current syncing');
assert.match(certificationCapabilityGapsSource, /后续能力[\s\S]*gaps/, 'certification page must present pending capabilities through the capability gaps component');
assert.match(disabilityCertificationMapperSource, /contractGaps: \[['"]真实上传接入['"], ['"]安全材料查看['"], ['"]重新提交结果同步['"]\]/, 'certification gaps must stay user-facing and aligned with the real-flow seam');
assert.match(disabilityCertificationMapperSource, /id: ['"]rejected['"][\s\S]*secondaryActionText: ['"]查看重提说明['"]/, 'rejected state must show resubmit guidance only through mapper-provided copy');
assert.match(disabilityCertificationAdapterSource, /stateId === ['"]rejected['"] \? view\.resubmit\?\.message/, 'rejected primary action must use mapper-provided resubmit copy');
assert.doesNotMatch(disabilityCertificationPageSource, /重新提交成功|再次提交成功|resubmit|reSubmit|重新提交交互|等待重新提交/, 'certification page must not own resubmit UI state or fake resubmit success locally');
assert.doesNotMatch(resubmitReadinessRuntimeSources, /canResubmit|resubmitMessage|AuditStatus\.Rejected|重新提交成功|再次提交成功|已重新提交|重提成功/, 'pages/components must not infer resubmit eligibility or fake resubmit success locally');
assert.match(resubmitContractSources, /canResubmit[\s\S]*resubmitMessage/, 'mapper/adapter model must consume shared canResubmit and resubmitMessage');
assert.doesNotMatch(resubmitContractSources, /resubmitStatus|resubmitState|resubmitted|重新提交成功|再次提交成功|已重新提交|重提成功/, 'miniapp must not create local resubmit states or success copy');
assert.doesNotMatch(displaySources, /disability-certification-upload-adapter/, 'pages and components must not import the material upload adapter seam directly');
assert.match(disabilityCertificationPageSource, /handleSubmit[\s\S]*view\.value\.submitUnavailableText/, 'pending page action must render adapter-provided unavailable submit copy until full form data exists');
assert.match(disabilityCertificationAdapterSource, /submitDisabilityCertification[\s\S]*hasSubmittableDisabilityCertificationMaterials[\s\S]*submitMiniappDisabilityCertification/, 'adapter submit seam must guard material readiness before posting');
assert.match(disabilityCertificationPageSource, /view\.actionDisabled[\s\S]*view\.submitUnavailableText/, 'submit action must currently render safe unavailable copy from adapter view model');
assert.match(disabilityCertificationFixtureSource, /submitUnavailableText: ['"]暂不可提交['"]/, 'pending fixture must keep submit button copy clear that submission is not currently available');
assert.match(disabilityCertificationApiSource, /message: ['"]未上传材料，材料准备完成后可提交['"]/, 'submit facade must explain missing materials and upload preparation before submission is available');
assert.match(disabilityCertificationApiSource, /submitUnavailableText: ['"]暂不可提交['"]/, 'API fallback view must keep disabled submit copy aligned with the pending fixture');
assert.doesNotMatch(disabilityCertificationPageSource, /requiredMaterials\.length|fileUrl|objectKey|bucket|signedUrl|signedURL|secret|internalPath|storageRef|materials:\s*\[\]/, 'certification page must not inspect material internals or submit empty materials locally');
assert.doesNotMatch(certificationMaterialDisplaySources, /fileUrl|objectKey|bucket|signedUrl|signedURL|secret|internalPath|storageRef/, 'certification page and material preview surfaces must render only safe material summaries, never raw file URLs or storage references');
assert.doesNotMatch(certificationReadinessDisplaySources, /fileUrl|objectKey|storageRef|signedUrl|signedURL|bucket|bucketName|secret|internalPath|internalFilePath/, 'certification page, material views, and application preparation surfaces must not use internal storage fields or raw file URLs');
assert.doesNotMatch(displaySources, /uni\.uploadFile|uploadFile|\/api\/v1\/miniapp\/disability-certification\/(?:materials|uploads|files)|\/api\/v1\/miniapp\/uploads/, 'certification pages and entry surfaces must not wire material upload outside the upload adapter seam');
assert.match(profilePageSource, /<ProfileCertificationEntry/, 'profile page must render disability certification entry component');
assert.match(profilePageSource, /:entry="profile\.disabilityCertificationEntry"/, 'profile page must pass certification entry view model');
assert.match(profilePageSource, /:status-text="profile\.disabilityAuthStatus"/, 'profile page must pass certification pending status text');
assert.match(profilePageSource, /loadProfileOverviewWithCertificationStatus/, 'profile page must refresh certification entry status through profile facade');
assert.match(profilePageSource, /profile = ref\(overview\.profile\)/, 'profile page must keep certification status as reactive profile view model');
assert.match(profileAdapterSource, /loadDisabilityCertificationView[\s\S]*mergeCertificationStatus[\s\S]*loadProfileOverviewWithCertificationStatus/, 'profile adapter must merge certification current status through adapter facade');
assert.match(profileAdapterSource, /catch[\s\S]*认证状态暂未同步，可进入认证页查看/, 'profile adapter must degrade certification status without blocking mine page');
assert.match(profileAdapterSource, /certification\.status\.key === ['"]not_submitted['"] \? ['"]去认证['"] : ['"]查看认证['"]/, 'profile certification entry action must stay aligned with certification current status');
assert.match(profileCertificationEntrySource, /StatusBadge :text="statusText" :tone="entry\.statusTone \?\? ['"]warning['"]"/, 'profile certification entry must render facade-provided status text and tone');
assert.doesNotMatch(profilePageSource, /disability-certification-adapter|miniapp-disability-certification-api|miniapp-disability-certification-mapper/, 'profile page must not import certification API or mapper directly');
assert.doesNotMatch(profileAdapterSource, /miniapp-disability-certification-api|\/api\/v1\/miniapp\/disability-certification/, 'profile adapter must not request certification API directly');
assert.match(profileCertificationEntrySource, /entry\.description/, 'profile certification component must render certification explanation');
assert.match(profileCertificationEntrySource, /entry\.pendingCopy/, 'profile certification component must render API-pending certification copy');
assert.match(profileCertificationEntrySource, /aria-label="`\$\{entry\.title\}，\$\{entry\.pendingCopy\}`"/, 'profile entry must expose readable status text for assistive tech');
assert.match(profileCertificationEntrySource, /entry\.statusTone \?\? ['"]warning['"]/, 'profile certification entry must render adapter-provided status tone with safe fallback');
assert.match(resumeMapperSource, /认证状态待同步/, 'resume mapper must keep unknown certification status as pending sync copy');
assert.doesNotMatch(displaySources, /uni\.request|uni\.uploadFile/, 'disability certification entry surfaces must not call request or upload APIs directly');
assert.doesNotMatch(displaySources, /待平台审核通过|正在平台审核|残疾证待审核/, 'miniapp must not expose invented disability certification review states');
assert.doesNotMatch(displaySources, /上传成功|材料上传成功|提交成功|认证成功|已认证/, 'miniapp must not fake disability certification success before API contract');
assert.doesNotMatch(displaySources, /重新提交成功|再次提交成功|已重新提交/, 'miniapp must not fake disability certification resubmit success before API contract');
assert.doesNotMatch(`${disabilityCertificationPageSource}\n${disabilityCertificationFixtureSource}`, /提交成功|认证成功|已认证/, 'certification pending UX must not show fake success copy');
assert.doesNotMatch(mpAdapterSource, /fetchMiniappDisability|saveMiniappDisability|uploadMiniappDisability|disabilityCertificationApi|certificateFileUrl|materialFileUrl/, 'mp-adapter facade must not grow real disability certification API logic');
assert.doesNotMatch(mpAdapterSource, /uploadFile|\/api\/v1\/miniapp\/disability-certification\/(?:materials|uploads|files)/, 'mp-adapter facade must not own disability material upload wiring');
assert.doesNotMatch(displaySources, /\/api\/v1\/miniapp\/[^'"]*(disability|certification|certificate|auth)/i, 'certification pages and fixtures must not compose disability certification API paths directly');
assert.doesNotMatch(`${displaySources}\n${adapterSources}`, /oss-|materialFileUrl|certificateFileUrl|identityProofFileUrl|objectKey|bucketName|signature|secret|signedUrl|signedURL|signed_url|internalPath|internalFilePath|platformLog|auditLog|audit-log|reviewLog|auditDiagnostics/, 'miniapp must not hardcode certification material object keys, signatures, internal paths, secrets, platform logs, or audit diagnostics');
assert.doesNotMatch(`${displaySources}\n${safeMaterialPreviewSource}\n${certificationMaterialStatePanelSource}`, /uploadToken|upload token|OSS|ossSecret|accessKey|accessSecret|secretKey|authorization|bearer|上传令牌|上传密钥|正式上传已接入|真实材料服务已接入/, 'miniapp material UI must not expose upload provider secrets or claim production material provider completion');
assert.doesNotMatch(`${displaySources}\n${safeMaterialPreviewSource}\n${disabilityCertificationUploadAdapterSource}\n${disabilityCertificationFixtureSource}`, /operatorId|auditTaskId/, 'certification display surfaces and safe material view must not expose actors or audit task ids');
assert.doesNotMatch(displaySources, /处理人|分配状态|审核工单|审核任务|操作日志|平台日志|internalReview|reviewAssignee/, 'miniapp must not expose platform internal review workflow fields');
assert.doesNotMatch(certificationRuntimeCopySources, /API 契约|接口契约|当前认证详情 DTO|错误码|正式登录态|shared-kernel/, 'certification runtime copy must not expose engineering contract jargon to miniapp users');

console.info('miniapp disability certification entry source verification passed');
