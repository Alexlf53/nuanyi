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
  const previewFixturePath = 'apps/enterprise-web/src/features/enterprise-pages/jobs-management-board.typecheck.ts';

  for (const filePath of listTypeScriptFiles(enterpriseWebRoot)) {
    const source = readWorkspaceFile(filePath);
    const allowsSinglePreviewFixture = filePath.endsWith('jobs-management-board.typecheck.ts');

    assert.equal(
      source.includes('const standardJobCatalogItems = ['),
      false,
      `enterprise-web should not define a second standard job catalog array: ${filePath}`,
    );
    assert.equal(
      source.includes('const standardJobCatalogPreview: StandardJobCatalogItemDto = {'),
      allowsSinglePreviewFixture,
      `enterprise-web typecheck preview allowance drifted unexpectedly: ${filePath}`,
    );
    assert.equal(
      source.includes("code: 'OCC-CS-001'") && source.includes("name: '售后客服专员'") && source.includes("category: '客服'"),
      allowsSinglePreviewFixture,
      `enterprise-web should not embed standard job catalog entry literals outside the single typecheck preview: ${filePath}`,
    );
    assert.equal(
      source.includes("code: 'OCC-WY-001'"),
      false,
      `enterprise-web should not hand-maintain multiple standard job catalog entries: ${filePath}`,
    );
  }

  const previewFixtureSource = readWorkspaceFile(previewFixturePath);
  assert.equal(
    previewFixtureSource.includes('const standardJobCatalogPreview: StandardJobCatalogItemDto = {'),
    true,
    'enterprise-web shared catalog preview fixture should stay singular and type-only',
  );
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

function assertMiniappPublicListVisibilityStaysStandardCatalogAgnostic() {
  const dtoSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/jobs/job-posting.dto.ts');
  const applicationSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/jobs/job-posting.application-service.ts');
  const repositorySource = readWorkspaceFile('apps/api/src/modules/domain/jobs/job-posting.repository.ts');

  for (const forbidden of ['standardJobCode', 'category?: string', 'expectation', 'jobExpectation']) {
    assert.equal(
      dtoSource.includes(forbidden),
      false,
      `miniapp public job query DTO should not add ${forbidden} filtering by default`,
    );
  }

  assert.equal(
    applicationSource.includes('this.domainService\n      .listPublished()'),
    true,
    'miniapp public job list should keep starting from published jobs before optional query filters',
  );
  assert.equal(
    applicationSource.includes('query.experienceRequirement'),
    true,
    'miniapp public job list may keep existing experience filter',
  );
  assert.equal(
    applicationSource.includes('query.educationRequirement'),
    true,
    'miniapp public job list may keep existing education filter',
  );
  assert.equal(
    applicationSource.includes('query.city'),
    true,
    'miniapp public job list may keep existing city filter',
  );
  assert.equal(
    repositorySource.includes("const publishedCompare = (right.publishedAt ?? '').localeCompare(left.publishedAt ?? '');"),
    true,
    'miniapp public job list sort should keep publishedAt descending as the first key',
  );
  assert.equal(
    repositorySource.includes('return right.companyId.localeCompare(left.companyId);'),
    true,
    'miniapp public job list sort should keep companyId descending as the tiebreaker',
  );
  for (const forbidden of ['auditTaskId', 'rejectReason', 'debug', 'mock', 'fallback', 'token']) {
    assert.equal(
      dtoSource.includes(forbidden),
      false,
      `miniapp public job DTO should not expose ${forbidden}`,
    );
  }
}

function assertMiniappApplicationPrecheckResponseStaysSafe() {
  const dtoSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application.dto.ts');
  const applicationSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application.application-service.ts');

  assert.equal(
    dtoSource.includes('export type {\n  MiniappApplicationCreateRequestDto,\n  MiniappApplicationCreateResultDto,\n  MiniappApplicationPrecheckRequestDto,\n  MiniappApplicationPrecheckResultDto,\n} from \'@nuanyi/shared-kernel\';'),
    true,
    'miniapp application DTO should keep precheck/create contracts sourced from shared-kernel',
  );
  assert.equal(
    applicationSource.includes('const result = this.domainService.precheckMiniappApplication(scope, body);'),
    true,
    'miniapp application precheck should stay delegated to domain precheck',
  );

  for (const allowed of [
    'canApply: result.canApply',
    'jobId: body.jobId',
    'jobTitle: result.job?.title',
    'companyId: result.job?.companyId',
    'companyName: result.job?.companyName',
    'resumeId: result.resume.resumeId',
    'resumeCompletion:',
    'blockReasons: result.blockReasons',
    'existingApplicationId: result.existingApplication?.applicationId',
  ]) {
    assert.equal(
      applicationSource.includes(allowed),
      true,
      `miniapp application precheck should keep ${allowed} in its safe response mapping`,
    );
  }

  for (const forbidden of ['debug', 'mock', 'fallback', 'token']) {
    assert.equal(
      applicationSource.includes(forbidden),
      false,
      `miniapp application precheck should not leak ${forbidden}`,
    );
  }
}

function assertMiniappApplicationCreateResponseStaysSafe() {
  const dtoSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application.dto.ts');
  const applicationSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application.application-service.ts');

  assert.equal(
    dtoSource.includes('MiniappApplicationCreateResultDto'),
    true,
    'miniapp application DTO should keep create result contract sourced from shared-kernel',
  );
  assert.equal(
    applicationSource.includes('return this.createWrite(scope, body);'),
    true,
    'miniapp application create should keep delegating to the write path seam',
  );
  assert.equal(
    applicationSource.includes('const { application, lead } = await this.domainService.createMiniappApplication(scope, body);'),
    true,
    'miniapp application create should stay delegated to domain create',
  );

  for (const allowed of [
    'applicationId: application.applicationId',
    'leadId: lead.leadId',
    'status: ApplicationStatus.Submitted',
    'leadStatus: DeliveryLeadStatus.PendingAssignment',
    'submittedAt: application.submittedAt',
    'jobId: application.jobId',
    'jobGroupId: application.jobGroupId',
    'title: application.jobTitle',
    'companyId: application.companyId',
    'companyName: application.companyName',
    'resumeSnapshotId: application.resumeSnapshotId',
    'resumeId: application.resumeSnapshot.resumeId',
  ]) {
    assert.equal(
      applicationSource.includes(allowed),
      true,
      `miniapp application create should keep ${allowed} in its safe response mapping`,
    );
  }

  for (const forbidden of ['debug', 'mock', 'fallback', 'token']) {
    assert.equal(
      applicationSource.includes(forbidden),
      false,
      `miniapp application create should not leak ${forbidden}`,
    );
  }
}

function runFieldDictionarySourceGuard() {
  assertSharedDictionarySourcesAreExported();
  assertStatusMetaSourcesAreExported();
  assertApiDoesNotOwnSharedCompanyDictionaryArrays();
  assertApiDoesNotOwnStandardJobCatalogArray();
  assertEnterpriseWebDoesNotOwnStandardJobCatalogArray();
  assertEnterpriseJobPublishPayloadStaysTitleOnly();
  assertMiniappPublicListVisibilityStaysStandardCatalogAgnostic();
  assertMiniappApplicationPrecheckResponseStaysSafe();
  assertMiniappApplicationCreateResponseStaysSafe();
}

runFieldDictionarySourceGuard();
console.log('field dictionary source guard passed');
