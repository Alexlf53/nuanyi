import assert from 'node:assert/strict';
import { createDomain } from './support/resume-lead-test-support';

async function main() {
  const domain = createDomain();
  const applyReadyPrecheck = domain.precheckMiniappApplication(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );
  if (!applyReadyPrecheck.job) {
    throw new Error('Expected published job fixture');
  }

  const incompleteButEligibleResume = {
    ...applyReadyPrecheck.resume,
    resumeId: 'resume-completion-ignored',
    userId: 'user-resume-completion-ignored',
    completenessScore: 80,
    missingRequiredFields: ['workExperienceOrEducation'],
  };
  const readPublishedJob = async () => applyReadyPrecheck.job;
  const readCandidateEligibility = async () => ({
    resume: incompleteButEligibleResume,
    hasApprovedDisabilityCertification: true,
  });
  const readExistingApplication = async () => null;

  const precheck = await domain.precheckMiniappApplicationRuntime(
    { userId: incompleteButEligibleResume.userId },
    { jobId: 'job-demo-1' },
    readPublishedJob,
    readCandidateEligibility,
    readExistingApplication,
  );
  assert.equal(precheck.canApply, true);
  assert.deepEqual(precheck.blockReasons, []);
  assert.deepEqual(precheck.resume.missingRequiredFields, ['workExperienceOrEducation']);

  const created = await domain.createMiniappApplicationRuntime(
    { userId: incompleteButEligibleResume.userId },
    { jobId: 'job-demo-1' },
    readPublishedJob,
    readCandidateEligibility,
    readExistingApplication,
  );
  assert.equal(created.application.userId, incompleteButEligibleResume.userId);
  console.info('miniapp application resume completion policy passed');
}

void main();
