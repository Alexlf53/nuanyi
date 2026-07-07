import assert from 'node:assert/strict';
import {
  applicationStatusMeta,
  auditStatusMeta,
  companyIndustryOptions,
  companyNatureOptions,
  deliveryLeadStatusMeta,
  interviewStatusMeta,
  jobStatusMeta,
  resumeEducationOptions,
  resumeWorkYearsOptions,
} from '@nuanyi/shared-kernel';
import { readWorkspaceFile } from './support/source-test-support';

function assertSharedDictionarySourcesAreExported() {
  assert.equal(resumeEducationOptions.length > 0, true);
  assert.equal(resumeWorkYearsOptions.length > 0, true);
  assert.equal(companyNatureOptions.length > 0, true);
  assert.equal(companyIndustryOptions.length > 0, true);
  assert.equal(resumeEducationOptions.includes('不限'), false);
  assert.equal(resumeWorkYearsOptions.includes('不限'), false);
}

function assertStatusMetaSourcesAreExported() {
  for (const meta of [
    auditStatusMeta,
    applicationStatusMeta,
    interviewStatusMeta,
    jobStatusMeta,
    deliveryLeadStatusMeta,
  ]) {
    assert.equal(Object.keys(meta).length > 0, true);
  }
}

function assertApiDoesNotOwnSharedCompanyDictionaryArrays() {
  const source = readWorkspaceFile('apps/api/src/modules/domain/company-onboarding/company-onboarding.contracts.ts');

  assert.equal(
    source.includes("from '@nuanyi/shared-kernel'"),
    true,
    'company onboarding contracts should consume shared-kernel dictionary source',
  );
  assert.equal(
    source.includes('export const companyNatureOptions = ['),
    false,
    'API should not define a second company nature option array',
  );
  assert.equal(
    source.includes('export const companyIndustryOptions = ['),
    false,
    'API should not define a second company industry option array',
  );
}

function runFieldDictionarySourceGuard() {
  assertSharedDictionarySourcesAreExported();
  assertStatusMetaSourcesAreExported();
  assertApiDoesNotOwnSharedCompanyDictionaryArrays();
}

runFieldDictionarySourceGuard();
console.log('field dictionary source guard passed');
