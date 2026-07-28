import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const jobFlowFixtureSource = readSource('src/adapters/fixtures/job-flow.fixture.ts');
const disabilityCertificationPageSource = readSource('src/subpackages/certification/disability.vue');

assert.match(
  jobFlowFixtureSource,
  /empty:\s*\{[\s\S]*title:\s*['"]暂无匹配职位['"][\s\S]*description:\s*['"]当前筛选条件下没有已发布职位，请调整筛选或稍后再试。['"][\s\S]*actionText:\s*['"]调整筛选['"]/,
  'demo empty state must be safe Chinese copy when the published job list is empty',
);

assert.match(
  disabilityCertificationPageSource,
  /<text class="disability-cert-page__title">残疾人认证<\/text>[\s\S]*<StatusBadge[\s\S]*残疾证上传[\s\S]*残疾证正面[\s\S]*残疾证反面[\s\S]*残疾人姓名[\s\S]*证件号[\s\S]*primary-text="提交审核"/,
  'disability certification page must keep the simplified demo form structure',
);
assert.doesNotMatch(
  disabilityCertificationPageSource,
  /账号资质|认证进度|暂不能提交认证资料|后续能力|待上传材料|CertificationProgressPanel|CertificationCapabilityGaps|SafeMaterialPreview|RuntimeState/,
  'disability certification page must not restore removed progress, future-capability, pending-material, or account-qualification cards',
);
assert.doesNotMatch(
  disabilityCertificationPageSource,
  /uni\.uploadFile|uni\.request|\/api\/v1|提交成功|认证成功|生产上传成功|uploadToken|signedUrl|objectKey|bucket|internalPath|auditLog|diagnostics/i,
  'disability certification page must not wire real upload/submission, fake success, or provider internals',
);

console.info('miniapp demo empty-state source verification passed');
