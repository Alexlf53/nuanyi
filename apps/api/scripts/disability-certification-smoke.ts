type SmokeMethod = 'GET' | 'POST';

interface SmokeStep {
  name: string;
  method: SmokeMethod;
  path: string;
  headers?: Record<string, string>;
  body?: unknown;
  assert: (payload: unknown) => void;
}

interface SmokeOptions {
  baseUrl: string;
  runReview: boolean;
  pendingUserId: string;
  approvedUserId: string;
  adminAccountId: string;
  auditTaskId: string;
}

const DEFAULT_OPTIONS: SmokeOptions = {
  baseUrl: process.env.NUNYI_API_SMOKE_BASE_URL ?? 'http://127.0.0.1:3001',
  runReview: process.argv.includes('--review'),
  pendingUserId: process.env.NUNYI_API_SMOKE_PENDING_USER_ID ?? 'user-disability-dev-pending',
  approvedUserId: process.env.NUNYI_API_SMOKE_APPROVED_USER_ID ?? 'user-disability-dev-approved',
  adminAccountId: process.env.NUNYI_API_SMOKE_ADMIN_ACCOUNT_ID ?? 'admin-disability-dev',
  auditTaskId: process.env.NUNYI_API_SMOKE_AUDIT_TASK_ID ?? 'disability-certification-audit-dev-pending',
};

async function main() {
  const options = DEFAULT_OPTIONS;
  const steps = createSmokeSteps(options);

  for (const step of steps) {
    await runStep(options.baseUrl, step);
  }

  console.log(
    `disability certification smoke passed (${steps.length} steps, review=${options.runReview ? 'enabled' : 'skipped'})`,
  );
}

export function createSmokeSteps(options: SmokeOptions = DEFAULT_OPTIONS): SmokeStep[] {
  const api = (path: string) => `/api/v1${path}`;
  const miniappPendingHeaders = {
    'x-miniapp-session-user-id': options.pendingUserId,
  };
  const miniappApprovedHeaders = {
    'x-miniapp-session-user-id': options.approvedUserId,
  };
  const adminHeaders = {
    'x-admin-session-account-id': options.adminAccountId,
  };

  return [
    {
      name: 'health',
      method: 'GET',
      path: api('/health'),
      assert: (payload) => {
        assertRecord(payload, 'health payload');
        assertEqual(payload.ok, true, 'health.ok');
        assertEqual(payload.service, 'nuanyi-api', 'health.service');
        assertEqual(payload.sampleStatus, 'submitted', 'health.sampleStatus');
      },
    },
    {
      name: 'miniapp current pending',
      method: 'GET',
      path: api('/miniapp/disability-certification/current'),
      headers: miniappPendingHeaders,
      assert: (payload) => {
        const data = unwrapSuccessData(payload, 'miniapp current pending');
        assertRecord(data, 'miniapp current pending data');
        assertNoSensitiveLeak(data);
        assertIncludes(['platform_pending', 'not_submitted'], data.status, 'miniapp pending status');
      },
    },
    {
      name: 'miniapp current approved',
      method: 'GET',
      path: api('/miniapp/disability-certification/current'),
      headers: miniappApprovedHeaders,
      assert: (payload) => {
        const data = unwrapSuccessData(payload, 'miniapp current approved');
        assertRecord(data, 'miniapp current approved data');
        assertNoSensitiveLeak(data);
        assertIncludes(['approved', 'not_submitted'], data.status, 'miniapp approved status');
      },
    },
    {
      name: 'admin tasks',
      method: 'GET',
      path: api('/admin/disability-certification-audit-tasks?page=1&pageSize=20'),
      headers: adminHeaders,
      assert: (payload) => {
        const data = unwrapSuccessData(payload, 'admin tasks');
        assertRecord(data, 'admin tasks data');
        assertArray(data.items, 'admin tasks items');
        assertRecord(data.pagination, 'admin tasks pagination');
        assertRecord(data.statusCounts, 'admin tasks statusCounts');
        assertNoSensitiveLeak(data);
      },
    },
    {
      name: 'admin detail',
      method: 'GET',
      path: api(`/admin/disability-certification-audit-tasks/${options.auditTaskId}`),
      headers: adminHeaders,
      assert: (payload) => {
        const data = unwrapSuccessData(payload, 'admin detail');
        assertRecord(data, 'admin detail data');
        assertArray(data.materials, 'admin detail materials');
        assertArray(data.statusHistory, 'admin detail statusHistory');
        assertNoSensitiveLeak(data);
      },
    },
    ...(options.runReview
      ? [
          {
            name: 'admin review approve',
            method: 'POST' as const,
            path: api(`/admin/disability-certification-audit-tasks/${options.auditTaskId}/reviews`),
            headers: adminHeaders,
            body: { result: 'approved' },
            assert: (payload: unknown) => {
              const data = unwrapSuccessData(payload, 'admin review approve');
              assertRecord(data, 'admin review approve data');
              assertNoSensitiveLeak(data);
            },
          },
        ]
      : []),
    {
      name: 'admin logs',
      method: 'GET',
      path: api(`/admin/disability-certification-audit-tasks/${options.auditTaskId}/logs?page=1&pageSize=10`),
      headers: adminHeaders,
      assert: (payload) => {
        const data = unwrapSuccessData(payload, 'admin logs');
        assertRecord(data, 'admin logs data');
        assertArray(data.logs, 'admin logs');
        assertNoSensitiveLeak(data);
      },
    },
    {
      name: 'admin status history',
      method: 'GET',
      path: api(`/admin/disability-certification-audit-tasks/${options.auditTaskId}/status-history`),
      headers: adminHeaders,
      assert: (payload) => {
        const data = unwrapSuccessData(payload, 'admin status history');
        assertArray(data, 'admin status history data');
        assertNoSensitiveLeak(data);
      },
    },
  ];
}

async function runStep(baseUrl: string, step: SmokeStep): Promise<void> {
  const response = await fetch(new URL(step.path, baseUrl), {
    method: step.method,
    headers: {
      ...(step.body ? { 'content-type': 'application/json' } : {}),
      ...step.headers,
    },
    body: step.body ? JSON.stringify(step.body) : undefined,
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(`${step.name} failed with HTTP ${response.status}: ${JSON.stringify(payload)}`);
  }

  step.assert(payload);
  console.log(`ok ${step.name}`);
}

function unwrapSuccessData(payload: unknown, name: string): unknown {
  assertRecord(payload, `${name} payload`);
  assertEqual(payload.success, true, `${name}.success`);

  return payload.data;
}

function assertRecord(value: unknown, name: string): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${name} must be an object`);
  }
}

function assertArray(value: unknown, name: string): asserts value is unknown[] {
  if (!Array.isArray(value)) {
    throw new Error(`${name} must be an array`);
  }
}

function assertEqual(actual: unknown, expected: unknown, name: string): void {
  if (actual !== expected) {
    throw new Error(`${name} expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }
}

function assertIncludes(allowed: unknown[], actual: unknown, name: string): void {
  if (!allowed.includes(actual)) {
    throw new Error(`${name} expected one of ${JSON.stringify(allowed)}, received ${JSON.stringify(actual)}`);
  }
}

function assertNoSensitiveLeak(value: unknown): void {
  const text = JSON.stringify(value);

  for (const forbidden of [
    'objectKey',
    'storageRef',
    'signature',
    'secret',
    'oss://',
  ]) {
    if (text.includes(forbidden)) {
      throw new Error(`smoke response must not include ${forbidden}`);
    }
  }
}

if (process.argv[1]?.endsWith('disability-certification-smoke.ts')) {
  void main();
}
