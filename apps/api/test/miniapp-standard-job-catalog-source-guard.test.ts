import assert from 'node:assert/strict';

import { standardJobCatalogItems } from '@nuanyi/shared-kernel';

import { assertSourceExcludes, assertSourceIncludes, readWorkspaceFile } from './support/source-test-support';

const publicCatalogService = readWorkspaceFile('apps/api/src/modules/foundation/dictionaries/standard-job-catalog.application-service.ts');
const enterpriseCatalogService = readWorkspaceFile('apps/api/src/modules/apps/enterprise/standard-job-catalog/standard-job-catalog.application-service.ts');
const expectationParser = readWorkspaceFile('apps/api/src/modules/apps/miniapp/resume/resume.dto.ts');

assert.equal(standardJobCatalogItems.length > 0, true);
assertSourceIncludes(publicCatalogService, ["from '@nuanyi/shared-kernel'", 'listStandardJobCatalogItems'], 'public standard job catalog service');
assertSourceExcludes(publicCatalogService, ['const standardJobCatalogItems = ['], 'public standard job catalog service');
assertSourceIncludes(enterpriseCatalogService, ['StandardJobCatalogApplicationService'], 'enterprise standard job catalog service');
assertSourceExcludes(enterpriseCatalogService, ['standardJobCatalogItems', 'matches('], 'enterprise standard job catalog service');
assertSourceIncludes(expectationParser, ['findStandardJobCatalogItem', 'standardJobCode', 'standardJobName'], 'miniapp job expectation parser');

console.log('miniapp standard job catalog source guard passed');
