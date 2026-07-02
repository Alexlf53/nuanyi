import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  countLines,
  listTypeScriptFiles,
  readWorkspaceDirectory,
  readWorkspaceFile,
} from './support/source-test-support';

function assertFacadeDelegates(source: string, methodName: string, delegateName: string) {
  assert.equal(
    source.includes(`${methodName}(`),
    true,
    `Expected ResumeLeadDomainService to expose ${methodName}`,
  );
  assert.equal(
    source.includes(`return this.${delegateName}.${methodName}`),
    true,
    `Expected ${methodName} to delegate to ${delegateName}`,
  );
}

function runResumeLeadDomainStructureGuard() {
  const facadeSource = readWorkspaceFile('apps/api/src/modules/domain/applications/resume-lead.domain-service.ts');
  const applicationSource = readWorkspaceFile(
    'apps/api/src/modules/domain/applications/resume-lead.application-domain-service.ts',
  );
  const interviewSource = readWorkspaceFile(
    'apps/api/src/modules/domain/applications/resume-lead.interview-domain-service.ts',
  );

  assert.equal(countLines(facadeSource) < 700, true, 'ResumeLeadDomainService should remain a thin facade');
  assert.equal(
    applicationSource.includes('export class ResumeLeadApplicationDomainService'),
    true,
    'application domain service split file should exist',
  );
  assert.equal(
    interviewSource.includes('export class ResumeLeadInterviewDomainService'),
    true,
    'interview domain service split file should exist',
  );

  assert.equal(facadeSource.includes('new ResumeLeadApplicationDomainService'), true);
  assert.equal(facadeSource.includes('new ResumeLeadInterviewDomainService'), true);
  assertFacadeDelegates(facadeSource, 'createMiniappApplication', 'applicationService');
  assertFacadeDelegates(facadeSource, 'markEnterpriseApplicationSuitable', 'applicationService');
  assertFacadeDelegates(facadeSource, 'markEnterpriseApplicationNotSuitable', 'applicationService');
  assertFacadeDelegates(facadeSource, 'inviteEnterpriseApplicationInterview', 'applicationService');
  assertFacadeDelegates(facadeSource, 'listEnterpriseInterviews', 'interviewService');
  assertFacadeDelegates(facadeSource, 'reinviteEnterpriseApplicationInterview', 'interviewService');

  assert.equal(
    facadeSource.includes('calculateApplicationAvailableActions'),
    false,
    'application action implementation should stay outside the facade',
  );
  assert.equal(
    facadeSource.includes('assertInterviewTransition'),
    false,
    'interview transition implementation should stay outside the facade',
  );
}

function runFoundationBoundaryGuard() {
  const foundationDirectory = readWorkspaceDirectory('apps/api/src/modules/foundation');
  const foundationSources = listTypeScriptFiles(foundationDirectory).map((filePath) => readFileSync(filePath, 'utf8'));

  for (const source of foundationSources) {
    assert.equal(source.includes('modules/domain'), false);
    assert.equal(source.includes('../domain'), false);
  }
}

runResumeLeadDomainStructureGuard();
runFoundationBoundaryGuard();
console.log('resume lead domain structure guard passed');
