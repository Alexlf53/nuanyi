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
  standardJobCatalogItems,
} from '@nuanyi/shared-kernel';
import {
  listTypeScriptFiles,
  readWorkspaceDirectory,
  readWorkspaceFile,
} from './support/source-test-support';

function assertSharedDictionarySourcesAreExported() {
  assert.equal(resumeEducationOptions.length > 0, true);
  assert.equal(resumeWorkYearsOptions.length > 0, true);
  assert.equal(companyNatureOptions.length > 0, true);
  assert.equal(companyIndustryOptions.length > 0, true);
  assert.equal(standardJobCatalogItems.length > 0, true);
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

function assertApiDoesNotOwnStandardJobCatalogArray() {
  const source = readWorkspaceFile('apps/api/src/modules/apps/enterprise/standard-job-catalog/standard-job-catalog.application-service.ts');

  assert.equal(
    source.includes("from '@nuanyi/shared-kernel'"),
    true,
    'standard job catalog application service should consume shared-kernel source',
  );
  assert.equal(
    source.includes('const standardJobCatalogItems = ['),
    false,
    'API should not define a second standard job catalog array',
  );
}

function assertEnterpriseWebDoesNotOwnStandardJobCatalogArray() {
  const enterpriseWebRoot = readWorkspaceDirectory('apps/enterprise-web/src');

  for (const filePath of listTypeScriptFiles(enterpriseWebRoot)) {
    const source = readWorkspaceFile(filePath);
    assert.equal(
      source.includes('const standardJobCatalogItems = ['),
      false,
      `enterprise-web should not define a second standard job catalog array: ${filePath}`,
    );
    assert.equal(
      source.includes("code: 'OCC-CS-001'"),
      false,
      `enterprise-web should consume shared catalog source instead of embedding OCC-CS-001: ${filePath}`,
    );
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

function assertEnterpriseJobPublishPayloadStaysTitleOnly() {
  const dtoSource = readWorkspaceFile('apps/api/src/modules/apps/enterprise/jobs/job-posting.dto.ts');
  const applicationSource = readWorkspaceFile('apps/api/src/modules/apps/enterprise/jobs/job-posting.application-service.ts');

  assert.equal(
    dtoSource.includes('standardJobCode'),
    false,
    'enterprise job publish DTO should not require standardJobCode before shared DTO design lands',
  );
  assert.equal(
    dtoSource.includes('standardJobName'),
    false,
    'enterprise job publish DTO should not require standardJobName before shared DTO design lands',
  );
  assert.equal(
    dtoSource.includes('standardJob?:'),
    false,
    'enterprise job publish DTO should not require nested standard job payload',
  );
  assert.equal(
    applicationSource.includes('title: raw.title ??'),
    true,
    'enterprise job publish seam should keep using title as the minimal catalog handoff',
  );
}

function runFieldDictionarySourceGuard() {
  assertSharedDictionarySourcesAreExported();
  assertStatusMetaSourcesAreExported();
  assertApiDoesNotOwnSharedCompanyDictionaryArrays();
  assertApiDoesNotOwnStandardJobCatalogArray();
  assertEnterpriseWebDoesNotOwnStandardJobCatalogArray();
  assertEnterpriseJobPublishPayloadStaysTitleOnly();
}

runFieldDictionarySourceGuard();
console.log('field dictionary source guard passed');
