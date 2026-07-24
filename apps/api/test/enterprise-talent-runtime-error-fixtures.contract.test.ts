import assert from 'node:assert/strict';

import { startEnterpriseTalentRuntimeServiceUnavailableFixture } from './helpers/enterprise-talent-runtime-error-fixtures';

async function main() {
  const previousSeedFlag = process.env.NUNYI_LOCAL_DEV_SEED;
  const previousNodeEnv = process.env.NODE_ENV;

  try {
    delete process.env.NUNYI_LOCAL_DEV_SEED;
    process.env.NODE_ENV = 'test';
    await assert.rejects(
      startEnterpriseTalentRuntimeServiceUnavailableFixture(),
      /NUNYI_LOCAL_DEV_SEED=1 is required/,
    );

    process.env.NUNYI_LOCAL_DEV_SEED = '1';
    process.env.NODE_ENV = 'production';
    await assert.rejects(
      startEnterpriseTalentRuntimeServiceUnavailableFixture(),
      /disabled in production/,
    );

    process.env.NODE_ENV = 'test';
    const fixture = await startEnterpriseTalentRuntimeServiceUnavailableFixture();

    try {
      const response = await fetch(`${fixture.baseUrl}/enterprise/candidates/by-job`);
      assert.equal(response.status, 503);
      assert.deepEqual(await response.json(), {
        success: false,
        error: {
          code: 'TEST_ENTERPRISE_TALENT_SERVICE_UNAVAILABLE',
          message: 'Enterprise talent runtime test fixture is unavailable',
        },
      });
    } finally {
      await fixture.close();
    }
    await assert.rejects(fetch(`${fixture.baseUrl}/enterprise/candidates/by-job`));
  } finally {
    restoreEnvironmentVariable('NUNYI_LOCAL_DEV_SEED', previousSeedFlag);
    restoreEnvironmentVariable('NODE_ENV', previousNodeEnv);
  }
}

function restoreEnvironmentVariable(name: string, value: string | undefined): void {
  if (value === undefined) {
    delete process.env[name];
    return;
  }
  process.env[name] = value;
}

void main()
  .then(() => console.log('enterprise talent runtime error fixtures contract passed'))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
