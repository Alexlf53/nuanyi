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
  const profileSource = readWorkspaceFile(
    'apps/api/src/modules/domain/applications/resume-lead.profile-domain-service.ts',
  );
  const adminLeadSource = readWorkspaceFile(
    'apps/api/src/modules/domain/applications/resume-lead.admin-lead-domain-service.ts',
  );
  const statsSource = readWorkspaceFile(
    'apps/api/src/modules/domain/applications/resume-lead.stats-domain-service.ts',
  );
  const prismaWriteRepositorySource = readWorkspaceFile(
    'apps/api/src/modules/domain/applications/resume-lead.prisma-write-repository.ts',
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
  assert.equal(
    profileSource.includes('export class ResumeLeadProfileDomainService'),
    true,
    'profile domain service split file should exist',
  );
  assert.equal(
    adminLeadSource.includes('export class ResumeLeadAdminLeadDomainService'),
    true,
    'admin lead domain service split file should exist',
  );
  assert.equal(
    statsSource.includes('export class ResumeLeadStatsDomainService'),
    true,
    'stats domain service split file should exist',
  );

  assert.equal(facadeSource.includes('new ResumeLeadApplicationDomainService'), true);
  assert.equal(facadeSource.includes('new ResumeLeadInterviewDomainService'), true);
  assert.equal(facadeSource.includes('new ResumeLeadProfileDomainService'), true);
  assert.equal(facadeSource.includes('new ResumeLeadAdminLeadDomainService'), true);
  assert.equal(facadeSource.includes('new ResumeLeadStatsDomainService'), true);
  assertFacadeDelegates(facadeSource, 'listJobExpectations', 'profileService');
  assertFacadeDelegates(facadeSource, 'getCurrentResume', 'profileService');
  assertFacadeDelegates(facadeSource, 'createMiniappApplication', 'applicationService');
  assertFacadeDelegates(facadeSource, 'markEnterpriseApplicationSuitable', 'applicationService');
  assertFacadeDelegates(facadeSource, 'markEnterpriseApplicationNotSuitable', 'applicationService');
  assertFacadeDelegates(facadeSource, 'inviteEnterpriseApplicationInterview', 'applicationService');
  assertFacadeDelegates(facadeSource, 'listEnterpriseInterviews', 'interviewService');
  assertFacadeDelegates(facadeSource, 'reinviteEnterpriseApplicationInterview', 'interviewService');
  assertFacadeDelegates(facadeSource, 'listAdminLeads', 'adminLeadService');
  assertFacadeDelegates(facadeSource, 'getAdminLeadRead', 'adminLeadService');
  assertFacadeDelegates(facadeSource, 'assignAdminLead', 'adminLeadService');
  assertFacadeDelegates(facadeSource, 'followAdminLead', 'adminLeadService');
  assertFacadeDelegates(facadeSource, 'completeAdminLead', 'adminLeadService');
  assertFacadeDelegates(facadeSource, 'overrideAdminApplicationStatus', 'adminLeadService');
  assertFacadeDelegates(facadeSource, 'countAdminLeadStatuses', 'statsService');
  assertFacadeDelegates(facadeSource, 'countAdminInterviewStatuses', 'statsService');
  assertFacadeDelegates(facadeSource, 'countEnterpriseApplicationStatuses', 'statsService');
  assertFacadeDelegates(facadeSource, 'countEnterpriseInterviewStatuses', 'statsService');
  assertFacadeDelegates(facadeSource, 'countEnterpriseInterviewsToday', 'statsService');
  assertFacadeDelegates(facadeSource, 'countEnterprisePlatformOverrides', 'statsService');
  assertFacadeDelegates(facadeSource, 'countAdminLeadsByCompany', 'statsService');
  assertFacadeDelegates(facadeSource, 'countAdminLeadsByJob', 'statsService');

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
  assert.equal(
    prismaWriteRepositorySource.includes('async updateInterviewStatus') &&
      prismaWriteRepositorySource.includes('tx.interview.update') &&
      prismaWriteRepositorySource.includes('tx.interviewStatusHistory.create') &&
      prismaWriteRepositorySource.includes('async updateAdminLead') &&
      prismaWriteRepositorySource.includes('tx.applicationLead.update') &&
      prismaWriteRepositorySource.includes('tx.applicationLeadFollowRecord.create'),
    true,
    'Resume lead write repository should keep application/interview/lead write side effects inside Prisma UOW methods',
  );
  assert.equal(
    adminLeadSource.includes('await this.writeRepository.updateAdminLead') &&
      interviewSource.includes('this.writeRepository.updateInterviewStatus') &&
      interviewSource.includes('await this.writeRepository.inviteEnterpriseApplicationInterview') &&
      !adminLeadSource.includes('void this.writeRepository.updateAdminLead') &&
      !interviewSource.includes('void this.writeRepository.updateInterviewStatus') &&
      !interviewSource.includes('void this.writeRepository.inviteEnterpriseApplicationInterview'),
    true,
    'Resume lead write actions, including reinvite, must await write UOW and must not return fake success when persistence fails',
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
