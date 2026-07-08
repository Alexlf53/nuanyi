import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { readWorkspaceFile } from './support/source-test-support';

function main() {
  const domainSource = readWorkspaceFile('apps/api/src/modules/domain/applications/resume-lead.application-domain-service.ts');
  const mapperSource = readWorkspaceFile('apps/api/src/modules/apps/miniapp/applications/application-error.mapper.ts');
  const errorsPath = resolve(process.cwd(), 'src/modules/domain/applications/resume-lead.errors.ts');
  const errorsSource = readWorkspaceFile('apps/api/src/modules/domain/applications/resume-lead.errors.ts');

  assert.equal(
    existsSync(errorsPath),
    true,
    'miniapp application domain error code seam must exist before removing mapper message mapping',
  );
  assert.equal(
    errorsSource.includes('export enum MiniappApplicationErrorCode'),
    true,
    'miniapp application domain error code enum must be defined',
  );
  assert.equal(
    errorsSource.includes('export class MiniappApplicationDomainError extends Error'),
    true,
    'miniapp application domain error class must be defined',
  );
  assert.equal(
    domainSource.includes('throw new MiniappApplicationDomainError('),
    true,
    'miniapp application create should raise domain error code instead of message-based Error',
  );
  assert.equal(
    domainSource.includes('throw new Error(toApplicationCreateErrorMessage(blockingReason));'),
    false,
    'miniapp application create should stop escalating blocking reasons through message-based Error',
  );

  for (const expected of [
    'MiniappApplicationErrorCode.JobNotFound',
    'MiniappApplicationErrorCode.JobNotPublished',
    'MiniappApplicationErrorCode.ResumeIncomplete',
    'MiniappApplicationErrorCode.DuplicateApplication',
    'MiniappApplicationErrorCode.ScopeRequired',
    'throw error;',
  ]) {
    assert.equal(
      mapperSource.includes(expected),
      true,
      `miniapp application error mapper should map domain code ${expected}`,
    );
  }

  for (const forbidden of [
    'error.message',
    "'Job not found'",
    "'Job is not published'",
    "'Resume is incomplete'",
    "'Duplicate application'",
    "'Candidate scope is required'",
  ]) {
    assert.equal(
      mapperSource.includes(forbidden),
      false,
      `miniapp application error mapper should stop depending on message literal ${forbidden}`,
    );
  }
}

main();
console.log('miniapp application error code preflight passed');
