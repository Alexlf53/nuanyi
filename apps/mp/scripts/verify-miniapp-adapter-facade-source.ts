import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

function collectSourceFiles(dir: string): string[] {
  const absoluteDir = join(projectRoot, dir);

  if (!existsSync(absoluteDir)) {
    return [];
  }

  return readdirSync(absoluteDir, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = `${dir}/${entry.name}`;

    if (entry.isDirectory()) {
      return collectSourceFiles(entryPath);
    }

    if (/\.(vue|ts)$/.test(entry.name)) {
      return [entryPath];
    }

    return [];
  });
}

const adapterPaths = [
  'src/adapters/job-adapter.ts',
  'src/adapters/application-adapter.ts',
  'src/adapters/interview-adapter.ts',
  'src/adapters/message-adapter.ts',
  'src/adapters/profile-adapter.ts',
  'src/adapters/resume-adapter.ts',
  'src/adapters/disability-certification-adapter.ts'
];

for (const path of adapterPaths) {
  assert.equal(existsSync(join(projectRoot, path)), true, `${path} must exist as first-split facade`);
}

const mpAdapterSource = readSource('src/adapters/mp-adapter.ts');
const jobAdapterSource = readSource('src/adapters/job-adapter.ts');
const applicationAdapterSource = readSource('src/adapters/application-adapter.ts');
const interviewAdapterSource = readSource('src/adapters/interview-adapter.ts');
const messageAdapterSource = readSource('src/adapters/message-adapter.ts');
const profileAdapterSource = readSource('src/adapters/profile-adapter.ts');
const resumeAdapterSource = readSource('src/adapters/resume-adapter.ts');
const disabilityCertificationAdapterSource = readSource('src/adapters/disability-certification-adapter.ts');
const pagesSource = [
  readSource('src/pages/jobs/index.vue'),
  readSource('src/pages/jobs/detail.vue'),
  readSource('src/pages/applications/check.vue'),
  readSource('src/pages/applications/detail.vue'),
  readSource('src/pages/messages/index.vue'),
  readSource('src/pages/profile/index.vue'),
  readSource('src/pages/resume/index.vue'),
  readSource('src/pages/certification/disability.vue')
].join('\n');
const migratedPagesSource = [
  readSource('src/pages/jobs/index.vue'),
  readSource('src/pages/jobs/detail.vue'),
  readSource('src/pages/applications/check.vue'),
  readSource('src/pages/applications/detail.vue'),
  readSource('src/pages/records/index.vue'),
  readSource('src/pages/messages/index.vue'),
  readSource('src/pages/profile/index.vue'),
  readSource('src/pages/resume/index.vue')
].join('\n');
const pageComponentComposableSource = collectSourceFiles('src/pages')
  .concat(collectSourceFiles('src/components'), collectSourceFiles('src/composables'))
  .map((path) => readSource(path))
  .join('\n');

assert.match(mpAdapterSource, /from ['"]\.\/job-adapter['"]/, 'mp-adapter must re-export job facade');
assert.match(mpAdapterSource, /from ['"]\.\/application-adapter['"]/, 'mp-adapter must re-export application facade');
assert.match(mpAdapterSource, /from ['"]\.\/interview-adapter['"]/, 'mp-adapter must re-export interview facade');
assert.match(mpAdapterSource, /from ['"]\.\/message-adapter['"]/, 'mp-adapter must re-export message facade');
assert.match(mpAdapterSource, /from ['"]\.\/profile-adapter['"]/, 'mp-adapter must re-export profile facade');
assert.match(mpAdapterSource, /from ['"]\.\/resume-adapter['"]/, 'mp-adapter must re-export resume facade');
assert.match(jobAdapterSource, /fetchMiniappJobs[\s\S]*fetchMiniappJobDetail/, 'job adapter must own job API facade');
assert.match(applicationAdapterSource, /precheckMiniappApplication[\s\S]*createMiniappApplication/, 'application adapter must own application create facade');
assert.match(applicationAdapterSource, /mergeInterviewRecordsFromApi/, 'application adapter must keep record refresh merge boundary');
assert.match(interviewAdapterSource, /acceptMiniappInterview[\s\S]*rejectMiniappInterview/, 'interview adapter must own candidate interview action facade');
assert.match(interviewAdapterSource, /mergeInterviewRecordsFromApi\(\[detailInterview\]\)/, 'interview adapter must refresh record detail after action');
assert.match(messageAdapterSource, /createInterviewMessageFromApi[\s\S]*loadMessagesWithState/, 'message adapter must own message facade');
assert.match(profileAdapterSource, /getProfileOverview/, 'profile adapter must own profile overview facade');
assert.match(resumeAdapterSource, /fetchMiniappCurrentResume[\s\S]*saveMiniappCurrentResume/, 'resume adapter must own current resume facade');
assert.match(disabilityCertificationAdapterSource, /getDisabilityCertificationPendingView[\s\S]*loadDisabilityCertificationView[\s\S]*submitDisabilityCertification/, 'disability certification adapter must own certification read and submit facade');
assert.match(migratedPagesSource, /@\/adapters\/job-adapter/, 'job pages must import job facade directly');
assert.match(migratedPagesSource, /@\/adapters\/application-adapter/, 'application pages must import application facade directly');
assert.match(migratedPagesSource, /@\/adapters\/interview-adapter/, 'application detail must import interview action facade directly');
assert.match(migratedPagesSource, /@\/adapters\/message-adapter/, 'messages page must import message facade directly');
assert.match(migratedPagesSource, /@\/adapters\/profile-adapter/, 'profile page must import profile facade directly');
assert.match(migratedPagesSource, /@\/adapters\/resume-adapter/, 'resume page must import resume facade directly');
assert.doesNotMatch(migratedPagesSource, /@\/adapters\/mp-adapter/, 'migrated low-risk pages must not import mp-adapter compatibility facade');
assert.doesNotMatch(
  pageComponentComposableSource,
  /@\/adapters\/mp-adapter/,
  'pages, components, and composables must not import mp-adapter compatibility facade'
);
assert.doesNotMatch(mpAdapterSource, /\bimport\s|\bfunction\s|\bconst\s|\blet\s|=>/, 'mp-adapter must stay a thin re-export facade');
assert.doesNotMatch(
  mpAdapterSource,
  /uni\.request|mpRequest|\/api\/v1|disability|certification|pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单|no_show|爽约|已爽约/,
  'mp-adapter must not contain requests, real API paths, certification logic, lead pool states, or no-show wording'
);
assert.doesNotMatch(pagesSource, /uni\.request|\/api\/v1\/miniapp/, 'pages must not request or compose miniapp API directly');
assert.doesNotMatch(
  `${mpAdapterSource}\n${jobAdapterSource}\n${applicationAdapterSource}\n${interviewAdapterSource}\n${messageAdapterSource}\n${profileAdapterSource}\n${resumeAdapterSource}\n${disabilityCertificationAdapterSource}`,
  /pending_assignment|pending_follow|following|待分配|待跟进|跟进中|已完单|no_show|爽约|已爽约/,
  'first-split facades must not expose platform lead pool or no-show wording'
);

console.info('miniapp adapter facade source verification passed');
