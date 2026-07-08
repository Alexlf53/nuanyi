import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { readWorkspaceFile } from './support/source-test-support';

function main() {
  const domainSource = readWorkspaceFile('apps/api/src/modules/domain/applications/resume-lead.application-domain-service.ts');
  const mapperSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application-error.mapper.ts');
  const errorsPath = resolve(process.cwd(), 'src/modules/domain/applications/resume-lead.errors.ts');

  assert.equal(
    existsSync(errorsPath),
    false,
    'miniapp application domain error code seam is still missing; add it before removing mapper message mapping',
  );
  assert.equal(
    domainSource.includes('throw new Error(toApplicationCreateErrorMessage(blockingReason));'),
    true,
    'miniapp application create still escalates blocking reasons through message-based Error',
  );
  assert.equal(
    domainSource.includes('function toApplicationCreateErrorMessage(reason: MiniappApplicationPrecheckBlockReason): string {'),
    true,
    'miniapp application create should keep its current message mapping preflight visible until domain error code seam lands',
  );

  for (const expected of [
    "'Job not found'",
    "'Job is not published'",
    "'Resume is incomplete'",
    "'Duplicate application'",
  ]) {
    assert.equal(
      mapperSource.includes(expected),
      true,
      `miniapp application error mapper should still document current message mapping risk for ${expected}`,
    );
  }

  assert.equal(
    mapperSource.includes('MiniappApplicationDomainError'),
    false,
    'miniapp application mapper should not claim a domain error code seam before it exists',
  );
}

main();
console.log('miniapp application error code preflight passed');
