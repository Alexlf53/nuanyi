import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const scriptDir = join(projectRoot, 'scripts');

function readScript(name: string) {
  return readFileSync(join(scriptDir, name), 'utf8');
}

const guardNames = readdirSync(scriptDir).filter((name) => /^verify-miniapp-.*\.ts$/.test(name));
const guardIndex = guardNames.join('\n');
const guardSource = guardNames.map(readScript).join('\n');

assert.match(guardIndex, /verify-miniapp-resume-edit-ux-source\.ts/, 'guard coverage must include resume edit UX boundaries');
assert.match(guardIndex, /verify-miniapp-disability-cert-entry-source\.ts/, 'guard coverage must include disability certification entry and material boundaries');
assert.match(guardIndex, /verify-miniapp-application-record-source\.ts/, 'guard coverage must include application record and interview state boundaries');
assert.match(guardIndex, /verify-miniapp-interview-message-source\.ts/, 'guard coverage must include interview message boundaries');
assert.match(guardIndex, /verify-miniapp-bottom-action-bar-source\.ts/, 'guard coverage must include shared bottom action bar safe-area boundaries');
assert.match(guardIndex, /verify-miniapp-accessibility-empty-state-source\.ts/, 'guard coverage must include readable Chinese runtime state boundaries');
assert.match(guardIndex, /verify-miniapp-request-boundary\.ts/, 'guard coverage must include page request boundary checks');

assert.match(guardSource, /uni\\\.request/, 'guards must keep page direct request checks');
assert.match(guardSource, /\\\/api\\\/v1/, 'guards must keep direct API path checks');
assert.match(guardSource, /uni\\\.uploadFile/, 'guards must keep upload request checks');
assert.match(guardSource, /real material upload readiness must be owned by the upload adapter seam/, 'guards must keep real upload entry constrained to upload adapter seam');
assert.match(guardSource, /certification pages and entry surfaces must not wire material upload outside the upload adapter seam/, 'guards must prevent page-level material upload wiring');
assert.match(guardSource, /submit material readiness must stay inside the upload adapter seam/, 'guards must keep submit material readiness inside the upload seam');
assert.match(guardSource, /certification page must not own resubmit UI state or fake resubmit success locally/, 'guards must keep resubmit readiness out of page-local state');
assert.match(guardSource, /mapper\/adapter model must consume shared canResubmit and resubmitMessage/, 'guards must keep resubmit eligibility inside mapper and adapter view models');
assert.match(guardSource, /miniapp must not create local resubmit states or success copy/, 'guards must prevent local resubmit state enums or success copy');
assert.match(guardSource, /objectKey/, 'guards must keep object key checks');
assert.match(guardSource, /fileUrl/, 'guards must keep file URL display checks');
assert.match(guardSource, /bucket/, 'guards must keep bucket display checks');
assert.match(guardSource, /signedUrl/, 'guards must keep signed URL checks');
assert.match(guardSource, /internalPath/, 'guards must keep internal path checks');
assert.match(guardSource, /storageRef/, 'guards must keep storage reference checks');
assert.match(guardSource, /certification page, material views, and application preparation surfaces must not use internal storage fields/, 'guards must keep certification and application preparation storage-field boundaries');
assert.match(guardSource, /safe material provider readiness must map raw material DTOs to file name, size, and uploaded-at summary only/, 'guards must keep safe material provider readiness summary-only mapping');
assert.match(guardSource, /upload token readiness must stay inside the upload flow seam before dev upload handoff/, 'guards must keep upload token readiness inside the upload flow seam');
assert.match(guardSource, /miniapp material UI must not expose upload provider secrets or claim production material provider completion/, 'guards must prevent material UI from exposing upload provider secrets or production completion claims');
assert.match(guardSource, /pending_assignment/, 'guards must keep platform lead pool state checks');
assert.match(guardSource, /no_show/, 'guards must keep no-show state checks');
assert.match(guardSource, /爽约/, 'guards must keep no-show Chinese wording checks');
assert.match(guardSource, /BottomActionBar[\s\S]*safe-area-inset-bottom/, 'guards must keep bottom action bar safe-area checks');
assert.match(guardSource, /certification large-text mode must reserve bottom safe space/, 'guards must keep certification large-text bottom safe-space checks');
assert.match(guardSource, /status badge must wrap long labels/, 'guards must keep status badge wrapping checks');
assert.match(guardSource, /application precheck certification entry must dispatch fixture navigation targets through facade/, 'guards must keep application precheck certification navigation facade checks');
assert.match(guardSource, /application check preparation actions must keep large-text touch height/, 'guards must keep application preparation large-text action checks');
assert.match(guardSource, /edit-view[\s\S]*ResumeEditSection/, 'guards must keep resume edit page-local helper checks');
assert.match(guardSource, /真实消息 API 尚未接入/, 'guards must block user-facing message API engineering wording');
assert.match(guardSource, /端内 mock/, 'guards must block user-facing mock wording');
assert.match(guardSource, /权限码\|RBAC\|session\|sessionKey\|openId\|unionId\|loginCode\|authCode\|jsCode\|header\|token\|userId\|permissionCode\|role\|statusCode\|raw backend\|error stack\|diagnostics\|runtimeEnforced\|productionReady\|scope\|scopedRead\|reviewerScope\|reviewerDataScope\|dataScope\|availableActions\|disabledReason\|gapMatrix/, 'guards must block user-facing login, permission, auth, and scoped RBAC runtime gap wording');
assert.match(guardSource, /shared-kernel\|API 契约\|接口契约/, 'guards must block user-facing shared contract engineering wording');
assert.match(guardSource, /401[\s\S]*403[\s\S]*MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE[\s\S]*MP_REQUEST_FORBIDDEN_ERROR_TITLE/, 'guards must keep miniapp 401/403 responses mapped to safe candidate-facing copy');
assert.match(guardSource, /miniapp pages and components must not consume RBAC roles, permission codes, menu permissions, or button permissions/, 'guards must keep RBAC and permission consumption out of miniapp pages');
assert.match(guardSource, /resume, application, interview, disability certification, and request error visible copy must stay candidate-facing/, 'guards must keep auth error user copy coverage across miniapp candidate flows');
assert.match(guardSource, /future real session provider swaps must not add login, header, or session provider details to pages and components/, 'guards must keep future session provider swaps inside provider and adapter seams');
assert.match(guardSource, /real login provider contract preflight must keep login, header, and session details out of pages and components/, 'guards must keep real login provider contract details out of pages and components');
assert.match(guardSource, /miniapp pages and components must not hold upload tokens, OSS secrets, or authorization details/, 'guards must keep upload tokens and OSS secrets out of miniapp pages and components');
assert.match(guardSource, /miniapp user-facing copy must not expose upload tokens, OSS secrets, fake material success, or production completion wording/, 'guards must keep upload provider secrets and fake material success out of user-facing copy');
assert.match(guardSource, /request seam must not become the real login provider or expose login contract details/, 'guards must keep request seam from owning real login provider contract details');
assert.match(guardSource, /miniapp pages and components must not consume RBAC diagnostics, runtime gap matrix, data scope, roles, or permission codes/, 'guards must keep RBAC runtime diagnostics out of miniapp pages and components');
assert.match(guardSource, /miniapp pages and components must not consume scoped RBAC action or reviewer fields/, 'guards must keep scoped RBAC action and reviewer fields out of miniapp pages and components');
assert.match(guardSource, /miniapp business adapters and mappers must not treat scoped RBAC fields as candidate business state/, 'guards must keep scoped RBAC fields out of miniapp business state mapping');
assert.match(guardSource, /business adapters and mappers must not own real login provider secrets or temporary session constants/, 'guards must keep real login provider secrets out of business adapters and mappers');
assert.match(guardSource, /application and interview runtime copy must not claim full module closeout or production loop completion/, 'guards must prevent application and interview partial slices from being documented as complete production modules');
assert.match(guardSource, /application and interview pages\/components must not expose mock or fallback wording as user-visible truth/, 'guards must prevent application and interview pages from presenting mock or fallback wording as truth');
assert.match(guardSource, /application create success must only come from the API create result before adding a local record/, 'guards must keep application create success tied to API result consumption');
assert.match(guardSource, /interview action success copy must only be returned from the API action branch/, 'guards must keep interview action success copy tied to API action results');
assert.match(guardSource, /detail page must only present action success toast and refresh success notice for API action results/, 'guards must prevent interview fallback branches from presenting action success');
assert.match(guardSource, /records page must refresh application and interview data on show after actions/, 'guards must keep application and interview action refresh on records page show');
assert.match(guardSource, /application detail refresh must separate API success notice from safe fallback error copy/, 'guards must keep application detail refresh success and fallback copy separated');
assert.match(guardSource, /interview adapter must read fresh detail after a successful action result/, 'guards must keep interview action success followed by a fresh detail read');
assert.match(guardSource, /application UOW smoke checklist must keep precheck and create behind the adapter\/API seam/, 'guards must keep application UOW smoke precheck and create boundaries');
assert.match(guardSource, /application detail smoke checklist must keep action success tied to API branch and refresh/, 'guards must keep application detail UOW smoke success refresh boundaries');
assert.match(guardSource, /interview UOW smoke checklist must keep action result, fresh detail refresh, and fallback branches explicit/, 'guards must keep interview UOW smoke action refresh boundaries');
assert.match(guardSource, /reinvite read path must create or merge API interview records from the candidate interview list/, 'guards must keep reinvite interview list records visible through read data');
assert.match(guardSource, /reinvited pending confirmation interviews must reuse the existing candidate response boundary/, 'guards must keep reinvited pending confirmation interviews on the existing response boundary');
assert.match(guardSource, /reinvite action copy must not present UOW, fixture, fallback, or dev session as production success/, 'guards must prevent reinvite UOW or dev seams from becoming fake production success copy');
assert.match(guardSource, /miniapp runtime source must not claim fixture, fallback, dev seams, or partial action slices as complete production capabilities/, 'guards must prevent MVP module status from overstating fixture, fallback, dev seams, or partial action slices');
assert.match(guardSource, /miniapp MVP runtime source must not consume platform lead pool or enterprise scoped RBAC fields/, 'guards must keep MVP miniapp modules out of platform lead pool and enterprise scoped RBAC fields');

console.info('miniapp guard coverage source verification passed');
