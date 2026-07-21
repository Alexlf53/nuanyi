import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const interviewApiSource = readSource('src/adapters/miniapp-interview-api.ts');
const interviewMapperSource = readSource('src/adapters/miniapp-interview-mapper.ts');
const adapterSource = readSource('src/adapters/mp-adapter.ts');
const interviewAdapterSource = readSource('src/adapters/interview-adapter.ts');
const detailPageSource = readSource('src/pages/applications/detail.vue');
const detailViewSource = readSource('src/pages/applications/application-detail-view.ts');
const interviewSectionSource = readSource('src/components/applications/ApplicationInterviewSection.vue');
const messagesPageSource = readSource('src/pages/messages/index.vue');
const messagePanelSource = readSource('src/components/MessagePanel.vue');

assert.match(interviewApiSource, /actions\/accept/, 'interview adapter must call accept action API');
assert.match(interviewApiSource, /actions\/reject/, 'interview adapter must call reject action API');
assert.match(interviewApiSource, /acceptMiniappInterview/, 'interview adapter must expose accept action');
assert.match(interviewApiSource, /rejectMiniappInterview/, 'interview adapter must expose reject action');
assert.match(interviewMapperSource, /mapMiniappInterviewActionResponse/, 'interview mapper must map action response through adapter layer');
assert.match(adapterSource, /acceptInterviewInvitation/, 'mp adapter must expose candidate accept action');
assert.match(adapterSource, /rejectInterviewInvitation/, 'mp adapter must expose candidate reject action');
assert.match(interviewAdapterSource, /fetchMiniappInterviewDetail/, 'interview adapter must refresh interview read data after action');
assert.match(interviewAdapterSource, /const detailInterview = await fetchMiniappInterviewDetail\(actionInterview\.interviewId\)/, 'interview adapter must read fresh detail after a successful action result');
assert.match(interviewAdapterSource, /upsertInterviewRecord\(detailInterview\)/, 'interview adapter must merge refreshed interview detail after action');
assert.match(interviewAdapterSource, /source:\s*['"]api['"][\s\S]*message:\s*action === ['"]accept['"] \? ['"]已确认参加面试['"] : ['"]已拒绝面试邀约['"]/, 'interview action success copy must only be returned from the API action branch');
assert.match(interviewAdapterSource, /source:\s*['"]error['"][\s\S]*message:\s*action === ['"]accept['"] \? ['"]接受面试失败['"] : ['"]拒绝面试失败['"][\s\S]*暂时没有提交成功/, 'interview action error branch must stay failure-only and must not fake success');
assert.match(interviewAdapterSource, /submitInterviewAction[\s\S]*acceptMiniappInterview[\s\S]*rejectMiniappInterview[\s\S]*fetchMiniappInterviewDetail\(actionInterview\.interviewId\)[\s\S]*upsertInterviewRecord\(detailInterview\)[\s\S]*source:\s*['"]api['"][\s\S]*catch[\s\S]*data:\s*undefined[\s\S]*source:\s*['"]error['"]/, 'interview action must return an error without cached detail when the action or fresh API read fails');
assert.match(detailPageSource, /<ApplicationInterviewSection/, 'detail page must render interview actions through presentation component');
assert.match(interviewSectionSource, /application\.interview\.status === ['"]pending_confirmation['"]/, 'detail interview component must only show actions for pending confirmation');
assert.match(interviewSectionSource, /v-if="application\.interview\.status === ['"]pending_confirmation['"]"[\s\S]*getInterviewActionButtonText\(['"]accept['"][\s\S]*getInterviewActionButtonText\(['"]reject['"]/, 'accept and reject actions must only be visible in pending confirmation state');
assert.match(interviewSectionSource, /:disabled="Boolean\(actionSubmitting\)"/, 'interview action buttons must keep duplicate-submit disabled state');
assert.match(detailPageSource, /actionSubmitting/, 'detail page must prevent duplicate action submission');
assert.match(detailPageSource, /正在同步面试进展[\s\S]*投递详情暂时没有同步成功[\s\S]*请检查网络后重试同步最新投递和面试进展/, 'detail page must keep Chinese loading and error copies for interview flow smoke');
assert.match(interviewSectionSource, /提交后会同步最新面试进展/, 'detail interview component must explain action refresh behavior');
assert.match(interviewSectionSource, /getInterviewActionSyncText\(actionSubmitting\)/, 'detail interview component must render explicit action submitting copy through view helper');
assert.match(detailViewSource, /正在提交接受反馈[\s\S]*正在提交拒绝反馈/, 'detail view helper must keep explicit action submitting copy');
assert.match(interviewSectionSource, /自动刷新面试进展和记录页展示/, 'detail interview component must explain post-action refresh scope');
assert.match(detailPageSource, /await refreshApplicationDetail\([^)]*已同步最新面试进展/, 'detail page must refresh read data and keep a safe success notice after action');
assert.match(detailPageSource, /actionSubmitting\.value = '';\s+return;/, 'detail page must keep duplicate-submit guard active until action refresh completes');
assert.match(detailPageSource, /if \(result\.source === ['"]api['"]\)[\s\S]*showMockToast\(result\.message\)[\s\S]*await refreshApplicationDetail/, 'detail page must only present action success toast and refresh success notice for API action results');
assert.match(detailPageSource, /detailError\.value = result\.source === ['"]error['"] \? result\.notice \?\? errorCopy\.description : ['"]['"]/, 'detail page must keep a safe Chinese refresh failure copy when detail refresh fails');
assert.doesNotMatch(interviewAdapterSource, /source:\s*['"]fallback['"]/, 'interview actions must not return cached details as fallback success');
assert.doesNotMatch(`${detailPageSource}\n${interviewSectionSource}`, /actions\/accept|actions\/reject|uni\.request/, 'detail page must not call or compose action API directly');
assert.doesNotMatch(`${detailPageSource}\n${interviewSectionSource}`, /已读成功|markRead|readMessage/, 'interview actions must not fake message read state');
assert.doesNotMatch(`${detailPageSource}\n${interviewSectionSource}\n${interviewAdapterSource}`, /UOW|事务|transaction|生产闭环|全量闭环|dev session|dev header|fixture 成功|fallback 成功|mock 成功/, 'interview action smoke checklist must not expose UOW, dev seam, or fake success wording to runtime source');
assert.doesNotMatch(`${detailPageSource}\n${interviewSectionSource}\n${interviewAdapterSource}\n${messagesPageSource}\n${messagePanelSource}`, /再次邀约(?:[\s\S]{0,24})(?:生产闭环|全量闭环|完整闭环)|fixture(?:[\s\S]{0,16})成功|fallback(?:[\s\S]{0,16})成功|dev session(?:[\s\S]{0,16})成功/i, 'reinvite action copy must not present UOW, fixture, fallback, or dev session as production success');
assert.doesNotMatch(`${interviewApiSource}\n${interviewMapperSource}\n${adapterSource}\n${interviewAdapterSource}\n${detailPageSource}\n${detailViewSource}\n${interviewSectionSource}`, /leadStatus|pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单/, 'interview actions must not expose platform lead pool states');
assert.doesNotMatch(`${interviewApiSource}\n${interviewMapperSource}\n${adapterSource}\n${interviewAdapterSource}\n${detailPageSource}\n${detailViewSource}\n${interviewSectionSource}`, /no_show|爽约|已爽约/, 'interview actions must not expose no-show wording');
assert.doesNotMatch(`${detailPageSource}\n${detailViewSource}\n${interviewSectionSource}\n${messagesPageSource}\n${messagePanelSource}`, /面试模块已完成|生产闭环|完整闭环|端内 mock|mock 状态|mock 成功|fallback 成功|兜底成功|模拟成功/, 'interview pages, messages, and components must not present partial action slices as a complete production module or mock/fallback success');
assert.doesNotMatch(`${interviewMapperSource}\n${adapterSource}\n${interviewAdapterSource}\n${detailPageSource}\n${detailViewSource}\n${interviewSectionSource}`, /scopedRead|reviewerScope|reviewerDataScope|availableActions|disabledReason|dataScope/, 'interview actions must not consume platform or enterprise scoped RBAC fields');

console.info('miniapp interview actions source verification passed');
