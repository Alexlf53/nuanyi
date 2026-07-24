import { companyIndustryOptions } from '@nuanyi/shared-kernel';

import {
  assertSourceExcludes,
  assertSourceIncludes,
  readWorkspaceFile,
} from './support/source-test-support';

const source = readWorkspaceFile('apps/api/src/modules/foundation/dictionaries/company-industry.application-service.ts');

assertSourceIncludes(
  source,
  ["from '@nuanyi/shared-kernel'", 'companyIndustryOptions.map'],
  'company industry catalog application service',
);
assertSourceExcludes(
  source,
  ['const companyIndustryOptions = ['],
  'company industry catalog application service',
);
if (companyIndustryOptions.length !== 17) {
  throw new Error('company industry shared catalog must contain 17 options');
}

console.log('company industry catalog source guard passed');
