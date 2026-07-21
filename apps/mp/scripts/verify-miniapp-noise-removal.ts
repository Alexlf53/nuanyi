import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string): string {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const recordsPage = readSource('src/pages/records/index.vue');
const recordCard = readSource('src/components/records/RecordCard.vue');
const profileEntry = readSource('src/components/profile/ProfileCertificationEntry.vue');
const profileAdapter = readSource('src/adapters/profile-adapter.ts');
const profileFixture = readSource('src/adapters/fixtures/profile.fixture.ts');

for (const page of ['src/pages/jobs/index.vue', 'src/pages/records/index.vue', 'src/pages/profile/index.vue']) {
  const source = readSource(page);
  assert.doesNotMatch(source, /MessageFab|MessagePanel|ContactQrModal/, `${page} must not render a global message or customer-service button`);
}

for (const component of ['MessageFab.vue', 'MessagePanel.vue', 'ContactQrModal.vue']) {
  assert.equal(existsSync(join(projectRoot, 'src/components', component)), false, `${component} must be removed with the global entry`);
}

assert.doesNotMatch(recordsPage, /v-else-if="recordNotice"|请稍后重试刷新/, 'records page must not render the redundant sync notice');
assert.match(recordCard, /v-if="!item\.interview"[\s\S]*:status-text="item\.statusText"[\s\S]*v-if="item\.interview"[\s\S]*:status-text="item\.interview\.statusView\.label"/, 'records with an interview must show one interview status instead of duplicate application and interview status');
assert.doesNotMatch(recordCard, /record-card__summary|面试结果摘要|面试\$\{item\.interview\.statusView\.label\}/, 'record card must not repeat status text');
assert.match(profileEntry, /v-if="entry\.description"[\s\S]*v-if="entry\.pendingCopy"/, 'profile certification entry must omit empty supplementary copy');
assert.match(profileAdapter, /pendingNotice\.state === ['"]error['"] \? ['"]['"] : certification\.status\.description/, 'profile certification API failure must retain only the warning status in profile');
assert.doesNotMatch(profileFixture, /联系客服/, 'profile fixture must not retain a customer-service entry');

console.info('miniapp noise removal source guard passed');
