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
  assertSourceExcludes,
  assertSourceIncludes,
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
  const publicCatalogSource = readWorkspaceFile('apps/api/src/modules/foundation/dictionaries/standard-job-catalog.application-service.ts');

  assertSourceIncludes(source, ['StandardJobCatalogApplicationService'], 'enterprise standard job catalog application service');
  assertSourceExcludes(source, ['const standardJobCatalogItems = ['], 'standard job catalog application service');
  assertSourceIncludes(publicCatalogSource, ["from '@nuanyi/shared-kernel'", 'listStandardJobCatalogItems'], 'public standard job catalog application service');
  assertSourceExcludes(publicCatalogSource, ['const standardJobCatalogItems = ['], 'public standard job catalog application service');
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

  assertSourceIncludes(source, ["from '@nuanyi/shared-kernel'"], 'company onboarding contracts');
  assertSourceExcludes(
    source,
    ['export const companyNatureOptions = [', 'export const companyIndustryOptions = ['],
    'company onboarding contracts',
  );
}

function assertEnterpriseJobPublishPayloadCarriesStandardJobSeam() {
  const dtoSource = readWorkspaceFile('apps/api/src/modules/apps/enterprise/jobs/job-posting.dto.ts');
  const applicationSource = readWorkspaceFile('apps/api/src/modules/apps/enterprise/jobs/job-posting.application-service.ts');

  assertSourceIncludes(
    dtoSource,
    ['standardJobCode?: string;', 'standardJobName?: string;'],
    'enterprise job publish DTO',
  );
  assertSourceIncludes(
    applicationSource,
    [
      'const session = this.enterpriseSessionService.resolve(headers);',
      'const normalizedBody = this.normalizeDraftBody(body);',
      'companyName: this.normalizeHeaderText(headers.companyName) || session.companyId,',
      'standardJobCode: raw.standardJobCode?.trim() || undefined',
      'standardJobName: raw.standardJobName?.trim() || undefined',
    ],
    'enterprise job publish application service',
  );
}

function assertMiniappPublicListVisibilityStaysStandardCatalogAgnostic() {
  const dtoSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/jobs/job-posting.dto.ts');
  const applicationSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/jobs/job-posting.application-service.ts');
  const repositorySource = readWorkspaceFile('apps/api/src/modules/domain/jobs/job-posting.repository.ts');

  for (const forbidden of ['standardJobCode', 'category?: string', 'expectation', 'jobExpectation']) {
    assertSourceExcludes(dtoSource, [forbidden], 'miniapp public job query DTO');
  }

  assertSourceIncludes(
    applicationSource,
    ['return this.domainService.listPublishedPage(input);', 'query.sort', 'query.experienceRequirement', 'query.educationRequirement', 'query.city'],
    'miniapp public job list application service',
  );
  assertSourceIncludes(
    repositorySource,
    [
      "const publishedCompare = (right.publishedAt ?? '').localeCompare(left.publishedAt ?? '');",
      'return left.jobId.localeCompare(right.jobId);',
    ],
    'job posting repository public sort',
  );
  assertSourceExcludes(
    dtoSource,
    ['auditTaskId', 'rejectReason', 'debug', 'mock', 'fallback', 'token'],
    'miniapp public job DTO',
  );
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
    'const jobId = this.normalizeJobId(body.jobId);',
    'jobId,',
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

  assertSourceExcludes(
    applicationSource,
    ['debug', 'mock', 'token'],
    'miniapp application precheck',
  );
  assertSourceIncludes(
    applicationSource,
    [
      'this.normalizeJobId(body.jobId);',
      "code: 'MINIAPP_APPLICATION_JOB_ID_REQUIRED'",
      "message: '职位标识不能为空'",
    ],
    'miniapp application input boundary',
  );
}

function assertMiniappApplicationCreateResponseStaysSafe() {
  const dtoSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application.dto.ts');
  const applicationSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application.application-service.ts');
  const errorMapperSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application-error.mapper.ts');
  const errorResponseSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application-error-response.ts');
  const domainErrorSource = readWorkspaceFile('apps/api/src/modules/domain/applications/resume-lead.errors.ts');
  const domainSource = readWorkspaceFile('apps/api/src/modules/domain/applications/resume-lead.application-domain-service.ts');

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
  assertSourceIncludes(
    applicationSource,
    ['mapMiniappApplicationError(error);'],
    'miniapp application create error seam',
  );
  assertSourceIncludes(
    errorMapperSource,
    [
      'MiniappApplicationDomainError',
      'MiniappApplicationErrorCode.JobNotFound',
      'MiniappApplicationErrorCode.JobNotPublished',
      'MiniappApplicationErrorCode.ResumeIncomplete',
      'MiniappApplicationErrorCode.DuplicateApplication',
      'MiniappApplicationErrorCode.ScopeRequired',
      'createMiniappApplicationHttpException',
      'throw error;',
    ],
    'miniapp application error mapper',
  );
  assertSourceIncludes(
    domainErrorSource,
    ['export enum MiniappApplicationErrorCode', 'export class MiniappApplicationDomainError extends Error'],
    'miniapp application domain error seam',
  );
  assertSourceIncludes(
    domainSource,
    ['throw new MiniappApplicationDomainError(', 'toMiniappApplicationErrorCode(blockingReason)'],
    'miniapp application domain create error seam',
  );
  assertSourceIncludes(
    errorResponseSource,
    ['success: false', 'error: {', 'new BadRequestException(shape)', 'new NotFoundException(shape)', 'new ConflictException(shape)'],
    'miniapp application error response',
  );
  assertSourceExcludes(
    errorMapperSource,
    ['debug', 'mock', 'fallback', 'token', 'statusCode', 'error.message', "'Job not found'", "'Job is not published'", "'Resume is incomplete'", "'Duplicate application'"],
    'miniapp application error mapper',
  );
  assertSourceExcludes(
    errorResponseSource,
    ['debug', 'mock', 'fallback', 'token', 'statusCode'],
    'miniapp application error response',
  );
  assertSourceExcludes(
    domainSource,
    ['throw new Error(toApplicationCreateErrorMessage(blockingReason));'],
    'miniapp application domain create error seam',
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

  assertSourceExcludes(
    applicationSource,
    ['debug', 'mock', 'token'],
    'miniapp application create',
  );
}

function runFieldDictionarySourceGuard() {
  assertSharedDictionarySourcesAreExported();
  assertStatusMetaSourcesAreExported();
  assertApiDoesNotOwnSharedCompanyDictionaryArrays();
  assertApiDoesNotOwnStandardJobCatalogArray();
  assertEnterpriseWebDoesNotOwnStandardJobCatalogArray();
  assertEnterpriseJobPublishPayloadCarriesStandardJobSeam();
  assertMiniappPublicListVisibilityStaysStandardCatalogAgnostic();
  assertMiniappApplicationPrecheckResponseStaysSafe();
  assertMiniappApplicationCreateResponseStaysSafe();
}

runFieldDictionarySourceGuard();
console.log('field dictionary source guard passed');
