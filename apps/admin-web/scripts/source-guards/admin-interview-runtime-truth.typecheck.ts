import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const interviewsRoot = join(projectRoot, 'src/features/platform-pages/interviews');
const policySource = readFileSync(join(interviewsRoot, 'interview-admin-policy.ts'), 'utf8');
const moduleApiSource = readFileSync(join(interviewsRoot, 'interview-module-api.ts'), 'utf8');
const adapterSource = readFileSync(join(interviewsRoot, 'interview-admin-adapter.ts'), 'utf8');
const pageSource = readFileSync(join(interviewsRoot, 'interviews-page.tsx'), 'utf8');

if (existsSync(join(interviewsRoot, 'interview-admin-fallback.ts'))) {
  throw new Error('Admin interview runtime must not retain local fallback state.');
}

['local-fixture', 'interviewApiSource', 'INTERVIEW_FIXTURE_SOURCE_LABEL'].forEach((forbiddenToken) => {
  if (policySource.includes(forbiddenToken) || moduleApiSource.includes(forbiddenToken)) {
    throw new Error(`Admin interview runtime must not retain fallback metadata: ${forbiddenToken}`);
  }
});

[
  'listAdminInterviewsFromDataSource(query)',
  'getAdminInterviewDetailFromDataSource(interviewId)',
  'recordAdminInterviewFollowupFromDataSource(payload)',
  'recordAdminInterviewResultFromDataSource(payload)',
  'recordAdminInterviewStatusFromDataSource(payload)',
  'requestAdminInterviewList(query)',
  'requestAdminInterviewDetail(interviewId)',
].forEach((requiredToken) => {
  if (!moduleApiSource.includes(requiredToken) && !adapterSource.includes(requiredToken)) {
    throw new Error(`Admin interview runtime must keep real API seam: ${requiredToken}`);
  }
});

[
  'listAdminInterviews',
  'getAdminInterviewDetail',
  'setReadError(error instanceof Error ? error.message',
  'onClick={() => void loadViewModel(submittedQuery)}',
].forEach((requiredToken) => {
  if (!pageSource.includes(requiredToken)) {
    throw new Error(`Admin interview page must preserve formal error/retry state: ${requiredToken}`);
  }
});

console.log('admin interview runtime truth guard passed');
