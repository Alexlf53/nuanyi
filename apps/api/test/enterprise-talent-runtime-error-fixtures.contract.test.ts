import assert from 'node:assert/strict';

import { EnterpriseApiError } from '../../enterprise-web/src/features/enterprise-session/enterprise-api-error';
import { startEnterpriseTalentRuntimeServiceUnavailableFixture } from './helpers/enterprise-talent-runtime-error-fixtures';

async function main() {
  const previousSeedFlag = process.env.NUNYI_LOCAL_DEV_SEED;
  const previousNodeEnv = process.env.NODE_ENV;
  const previousApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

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
    process.env.NEXT_PUBLIC_API_BASE_URL = fixture.baseUrl;
    const { requestEnterpriseApiData } = await import('../../enterprise-web/src/features/enterprise-session/enterprise-api-transport');

    try {
      await assert.rejects(
        requestEnterpriseApiData('/enterprise/candidates/by-job', {
          method: 'GET',
          fallbackMessage: '按职位搜索暂不可用，请稍后重试。',
        }),
        (error: unknown) => error instanceof EnterpriseApiError
          && error.kind === 'unavailable'
          && error.status === 503
          && error.code === 'TEST_ENTERPRISE_TALENT_SERVICE_UNAVAILABLE',
      );
    } finally {
      await fixture.close();
    }
  } finally {
    restoreEnvironmentVariable('NUNYI_LOCAL_DEV_SEED', previousSeedFlag);
    restoreEnvironmentVariable('NODE_ENV', previousNodeEnv);
    restoreEnvironmentVariable('NEXT_PUBLIC_API_BASE_URL', previousApiBaseUrl);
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
