import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  assertPageIsEmpty,
  assertRecord,
  buildBaseUrl,
  type IsolatedApiState,
  isRecord,
  type PageResponse,
  runStep,
  startIsolatedApiServer,
  stopServer,
  type SmokeStep,
  unwrapSuccessData,
  waitForHealth,
} from './demo-smoke-support';

interface DiagnosticItem {
  key: string;
  status: string;
  details?: Record<string, unknown>;
}

interface EmptyResetSmokeState extends IsolatedApiState {}

interface EmptyResetSmokeOptions {
  host: string;
  port: number;
}

const DEFAULT_OPTIONS: EmptyResetSmokeOptions = {
  host: process.env.NUNYI_API_EMPTY_RESET_SMOKE_HOST ?? '127.0.0.1',
  port: Number(process.env.NUNYI_API_EMPTY_RESET_SMOKE_PORT ?? '3217'),
};

const adminHeaders = {
  'x-admin-session-account-id': process.env.NUNYI_API_JOB_DEMO_ADMIN_ACCOUNT_ID ?? 'admin-demo-smoke-reviewer',
};

const enterpriseHeaders = {
  'x-enterprise-session-company-id': process.env.NUNYI_API_EMPTY_RESET_ENTERPRISE_COMPANY_ID ?? 'company-empty-demo',
  'x-enterprise-session-account-id': process.env.NUNYI_API_EMPTY_RESET_ENTERPRISE_ACCOUNT_ID ?? 'enterprise-empty-demo',
};

export function createDemoEmptyResetSmokeSteps(): SmokeStep<EmptyResetSmokeState>[] {
  return [
    {
      name: 'health',
      method: 'GET',
      path: () => '/api/v1/health',
      assert: (payload, state) => {
        assertRecord(payload, 'health payload');
        assert.equal(payload.ok, true);
        assert.equal(payload.service, 'nuanyi-api');

        const diagnostics = Array.isArray(payload.diagnostics) ? payload.diagnostics : [];
        const jobPostingPersistence = diagnostics.find(
          (item) => isRecord(item) && item.key === 'jobPosting.persistence',
        ) as DiagnosticItem | undefined;

        assert.ok(jobPostingPersistence, 'health diagnostics should include jobPosting.persistence');
        assert.equal(jobPostingPersistence?.details?.runtimeProvider, 'devFile');
        assert.equal(jobPostingPersistence?.details?.productionReady, false);
        assert.equal(jobPostingPersistence?.details?.prismaSeamProvider, 'none');
        assert.equal(jobPostingPersistence?.details?.devFilePersistenceEnabled, true);
        assert.equal(jobPostingPersistence?.details?.databaseUrlConfigured, false);
        assert.equal(jobPostingPersistence?.details?.reason, 'DATABASE_URL is not configured; using local dev file persistence');
      },
    },
    {
      name: 'admin company onboarding list empty',
      method: 'GET',
      path: () => '/api/v1/admin/audit-tasks?page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload) => {
        const list = unwrapSuccessData<PageResponse<unknown>>(payload, 'admin company onboarding list');
        assertPageIsEmpty(list, 'admin company onboarding list');
      },
    },
    {
      name: 'admin job audit list empty',
      method: 'GET',
      path: () => '/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload) => {
        const list = unwrapSuccessData<PageResponse<unknown>>(payload, 'admin job audit list');
        assertPageIsEmpty(list, 'admin job audit list');
      },
    },
    {
      name: 'miniapp public jobs list empty',
      method: 'GET',
      path: () => '/api/v1/miniapp/jobs?page=1&pageSize=20',
      assert: (payload) => {
        const list = unwrapSuccessData<PageResponse<unknown>>(payload, 'miniapp public jobs list');
        assertPageIsEmpty(list, 'miniapp public jobs list');
      },
    },
    {
      name: 'admin disability audit list empty',
      method: 'GET',
      path: () => '/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload) => {
        const list = unwrapSuccessData<{
          items: unknown[];
          pagination: PageResponse<unknown>['pagination'];
          statusCounts: Record<string, number>;
        }>(payload, 'admin disability audit list');
        assert.equal(Array.isArray(list.items), true);
        assert.equal(list.items.length, 0);
        assert.equal(list.pagination.totalItems, 0);
        assert.equal(list.statusCounts.total, 0);
      },
    },
    {
      name: 'enterprise jobs list empty',
      method: 'GET',
      path: () => '/api/v1/enterprise/jobs?page=1&pageSize=20',
      headers: enterpriseHeaders,
      assert: (payload) => {
        const list = unwrapSuccessData<PageResponse<unknown>>(payload, 'enterprise jobs list');
        assertPageIsEmpty(list, 'enterprise jobs list');
      },
    },
  ];
}

export async function runDemoEmptyResetSmoke(
  options: EmptyResetSmokeOptions = DEFAULT_OPTIONS,
): Promise<void> {
  const tempDir = mkdtempSync(join(tmpdir(), 'nuanyi-api-empty-reset-'));
  const steps = createDemoEmptyResetSmokeSteps();
  const state: EmptyResetSmokeState = {
    isolatedPort: options.port,
    storeFilePath: join(tempDir, 'job-posting-empty-store.json'),
  };
  const baseUrl = buildBaseUrl(options.host, state.isolatedPort);
  const server = startEmptyResetApiServer(state);

  try {
    await waitForHealth(baseUrl);

    for (const step of steps) {
      await runStep(baseUrl, step, state);
    }

    console.log(`API 演示空态 reset smoke 自检通过 (${steps.length} steps, port=${state.isolatedPort})`);
    console.log('注意：这是演示空态 smoke，不代表生产化闭环。');
  } finally {
    await stopServer(server);
  }
}

function startEmptyResetApiServer(state: EmptyResetSmokeState) {
  return startIsolatedApiServer(state, 'empty-reset-api', {
    NUNYI_API_DISABLE_DEFAULT_DEV_SEED: '1',
    NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER: 'devFile',
    NUNYI_API_JOB_POSTING_STORE_FILE: state.storeFilePath,
    NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION: '0',
  });
}

if (process.argv[1]?.endsWith('demo-empty-reset-smoke.ts')) {
  void runDemoEmptyResetSmoke();
}
