import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function readWorkspaceFile(relativePath: string): string {
  const candidates = [
    resolve(process.cwd(), relativePath),
    resolve(process.cwd(), '..', '..', relativePath),
  ];
  const filePath = candidates.find((candidate) => existsSync(candidate));

  if (!filePath) {
    throw new Error(`Workspace file not found: ${relativePath}`);
  }

  return readFileSync(filePath, 'utf8');
}

function countLines(source: string): number {
  return source.split('\n').length;
}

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

runResumeLeadDomainStructureGuard();
console.log('resume lead domain structure guard passed');
