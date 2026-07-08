import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';

type SmokeMethod = 'GET';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface DiagnosticItem {
  key: string;
  status: string;
  details?: Record<string, unknown>;
}

interface HealthPayload {
  ok: boolean;
  service: string;
  diagnostics: DiagnosticItem[];
}

interface PageResponse<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

interface CompanyOnboardingListItemDto {
  auditTaskId: string;
  authStatus: string;
}

interface JobPostingAuditTaskListItemDto {
  auditTaskId: string;
  jobId: string;
  status: string;
}

interface MiniappJobPostingDto {
  jobId: string;
  title: string;
  status: string;
}

interface DisabilityCertificationAuditTaskListItemDto {
  auditTaskId: string;
  applicationId: string;
  status: string;
}

interface EnterpriseJobPostingDto {
  jobId: string;
  title: string;
  status: string;
}

interface EmptyResetSmokeState {
  isolatedPort: number;
  storeFilePath: string;
}

interface SmokeStep {
  name: string;
  method: SmokeMethod;
  path: (state: EmptyResetSmokeState) => string;
  headers?: Record<string, string>;
  assert: (payload: unknown, state: EmptyResetSmokeState) => void;
}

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

export function createDemoEmptyResetSmokeSteps(): SmokeStep[] {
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
        const list = unwrapSuccessData<PageResponse<CompanyOnboardingListItemDto>>(
          payload,
          'admin company onboarding list',
        );
        assertPageIsEmpty(list, 'admin company onboarding list');
      },
    },
    {
      name: 'admin job audit list empty',
      method: 'GET',
      path: () => '/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20',
      headers: adminHeaders,
      assert: (payload) => {
        const list = unwrapSuccessData<PageResponse<JobPostingAuditTaskListItemDto>>(
          payload,
          'admin job audit list',
        );
        assertPageIsEmpty(list, 'admin job audit list');
      },
    },
    {
      name: 'miniapp public jobs list empty',
      method: 'GET',
      path: () => '/api/v1/miniapp/jobs?page=1&pageSize=20',
      assert: (payload) => {
        const list = unwrapSuccessData<PageResponse<MiniappJobPostingDto>>(payload, 'miniapp public jobs list');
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
          items: DisabilityCertificationAuditTaskListItemDto[];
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
        const list = unwrapSuccessData<PageResponse<EnterpriseJobPostingDto>>(payload, 'enterprise jobs list');
        assertPageIsEmpty(list, 'enterprise jobs list');
      },
    },
  ];
}

export async function runDemoEmptyResetSmoke(
  options: EmptyResetSmokeOptions = DEFAULT_OPTIONS,
): Promise<void> {
  const tempDir = mkdtempSync(join(tmpdir(), 'nuanyi-api-empty-reset-'));
  const state: EmptyResetSmokeState = {
    isolatedPort: options.port,
    storeFilePath: join(tempDir, 'job-posting-empty-store.json'),
  };
  const server = startIsolatedApiServer(state);

  try {
    await waitForHealth(options, state);

    for (const step of createDemoEmptyResetSmokeSteps()) {
      await runStep(buildBaseUrl(options, state), step, state);
    }

    console.log(
      `API 演示空态 reset smoke 自检通过 (${createDemoEmptyResetSmokeSteps().length} steps, port=${state.isolatedPort})`,
    );
    console.log('注意：这是演示空态 smoke，不代表生产化闭环。');
  } finally {
    await stopServer(server);
  }
}

function startIsolatedApiServer(state: EmptyResetSmokeState): ChildProcess {
  const child = spawn('pnpm', ['--filter', '@nuanyi/api', 'exec', 'tsx', 'src/main.ts'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: String(state.isolatedPort),
      DATABASE_URL: '',
      NUNYI_API_DISABLE_DEFAULT_DEV_SEED: '1',
      NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER: 'devFile',
      NUNYI_API_JOB_POSTING_STORE_FILE: state.storeFilePath,
      NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION: '0',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout?.on('data', (chunk) => {
    process.stdout.write(`[empty-reset-api] ${chunk}`);
  });
  child.stderr?.on('data', (chunk) => {
    process.stderr.write(`[empty-reset-api] ${chunk}`);
  });

  return child;
}

async function waitForHealth(
  options: EmptyResetSmokeOptions,
  state: EmptyResetSmokeState,
): Promise<void> {
  const baseUrl = buildBaseUrl(options, state);
  const deadline = Date.now() + 45_000;
  let lastError: unknown = null;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(new URL('/api/v1/health', baseUrl));

      if (response.ok) {
        return;
      }

      lastError = new Error(`health returned HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }

    await sleep(500);
  }

  throw new Error(`Timed out waiting for isolated API health: ${String(lastError)}`);
}

async function runStep(baseUrl: string, step: SmokeStep, state: EmptyResetSmokeState): Promise<void> {
  const response = await fetch(new URL(step.path(state), baseUrl), {
    method: step.method,
    headers: step.headers,
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(`${step.name} failed with HTTP ${response.status}: ${JSON.stringify(payload)}`);
  }

  step.assert(payload, state);
  console.log(`ok ${step.name}`);
}

async function stopServer(server: ChildProcess): Promise<void> {
  if (server.exitCode !== null || server.killed) {
    return;
  }

  await new Promise<void>((resolve) => {
    const timeout = setTimeout(() => {
      if (server.exitCode === null) {
        server.kill('SIGKILL');
      }
    }, 5_000);

    server.once('exit', () => {
      clearTimeout(timeout);
      resolve();
    });

    server.kill('SIGTERM');
  });
}

function buildBaseUrl(options: EmptyResetSmokeOptions, state: EmptyResetSmokeState): string {
  return `http://${options.host}:${state.isolatedPort}`;
}

function unwrapSuccessData<T>(payload: unknown, context: string): T {
  assertRecord(payload, `${context} payload`);
  assert.equal(payload.success, true, `${context} must return success=true`);

  return payload.data as T;
}

function assertPageIsEmpty(
  page: PageResponse<unknown>,
  context: string,
): void {
  assert.equal(Array.isArray(page.items), true, `${context} items must be an array`);
  assert.equal(page.items.length, 0, `${context} items must be empty`);
  assert.equal(page.pagination.page, 1, `${context} page must default to 1`);
  assert.equal(page.pagination.pageSize, 20, `${context} pageSize must default to 20`);
  assert.equal(page.pagination.totalItems, 0, `${context} totalItems must be 0`);
}

function assertRecord(value: unknown, label: string): asserts value is Record<string, any> {
  assert.equal(isRecord(value), true, `${label} must be a record`);
}

function isRecord(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

if (process.argv[1]?.endsWith('demo-empty-reset-smoke.ts')) {
  void runDemoEmptyResetSmoke();
}
