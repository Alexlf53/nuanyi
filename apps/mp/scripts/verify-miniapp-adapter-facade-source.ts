import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const adapterPaths = [
  'src/adapters/job-adapter.ts',
  'src/adapters/application-adapter.ts',
  'src/adapters/message-adapter.ts',
  'src/adapters/profile-adapter.ts'
];

for (const path of adapterPaths) {
  assert.equal(existsSync(join(projectRoot, path)), true, `${path} must exist as first-split facade`);
}

const mpAdapterSource = readSource('src/adapters/mp-adapter.ts');
const jobAdapterSource = readSource('src/adapters/job-adapter.ts');
const applicationAdapterSource = readSource('src/adapters/application-adapter.ts');
const messageAdapterSource = readSource('src/adapters/message-adapter.ts');
const profileAdapterSource = readSource('src/adapters/profile-adapter.ts');
const pagesSource = [
  readSource('src/pages/jobs/index.vue'),
  readSource('src/pages/jobs/detail.vue'),
  readSource('src/pages/applications/check.vue'),
  readSource('src/pages/applications/detail.vue'),
  readSource('src/pages/messages/index.vue'),
  readSource('src/pages/profile/index.vue')
].join('\n');

assert.match(mpAdapterSource, /from ['"]\.\/job-adapter['"]/, 'mp-adapter must re-export job facade');
assert.match(mpAdapterSource, /from ['"]\.\/application-adapter['"]/, 'mp-adapter must re-export application facade');
assert.match(mpAdapterSource, /from ['"]\.\/message-adapter['"]/, 'mp-adapter must re-export message facade');
assert.match(mpAdapterSource, /from ['"]\.\/profile-adapter['"]/, 'mp-adapter must re-export profile facade');
assert.match(jobAdapterSource, /fetchMiniappJobs[\s\S]*fetchMiniappJobDetail/, 'job adapter must own job API facade');
assert.match(applicationAdapterSource, /precheckMiniappApplication[\s\S]*createMiniappApplication/, 'application adapter must own application create facade');
assert.match(applicationAdapterSource, /mergeInterviewRecordsFromApi/, 'application adapter must keep record refresh merge boundary');
assert.match(messageAdapterSource, /createInterviewMessageFromApi[\s\S]*loadMessagesWithState/, 'message adapter must own message facade');
assert.match(profileAdapterSource, /getProfileOverview/, 'profile adapter must own profile overview facade');
assert.doesNotMatch(pagesSource, /uni\.request|\/api\/v1\/miniapp/, 'pages must not request or compose miniapp API directly');
assert.doesNotMatch(
  `${mpAdapterSource}\n${jobAdapterSource}\n${applicationAdapterSource}\n${messageAdapterSource}\n${profileAdapterSource}`,
  /pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单|no_show|爽约|已爽约/,
  'first-split facades must not expose platform lead pool or no-show wording'
);

console.info('miniapp adapter facade source verification passed');
