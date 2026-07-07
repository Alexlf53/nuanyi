const DEFAULT_OPTIONS = {
  baseUrl: process.env.NUNYI_ADMIN_DISABILITY_AUDIT_SMOKE_BASE_URL ?? 'http://127.0.0.1:3001',
  adminAccountId:
    process.env.NUNYI_ADMIN_DISABILITY_AUDIT_SMOKE_ADMIN_ACCOUNT_ID ?? 'platform-auditor-demo',
  path:
    process.env.NUNYI_ADMIN_DISABILITY_AUDIT_SMOKE_PATH ??
    '/api/v1/admin/disability-certification-audit-tasks?status=platform_pending&page=1&pageSize=20',
};

async function main() {
  const options = DEFAULT_OPTIONS;
  const withHeader = await requestJson(options.baseUrl, options.path, {
    headers: {
      'x-admin-session-account-id': options.adminAccountId,
    },
  });
  const withoutHeader = await requestRaw(options.baseUrl, options.path);

  assertRecord(withHeader, 'with header payload');
  assertEqual(withHeader.success, true, 'withHeader.success');
  assertRecord(withHeader.data, 'withHeader.data');
  assertArray(withHeader.data.items, 'withHeader.data.items');

  if (withHeader.data.items.length < 1) {
    throw new Error('with header response must include at least one disability certification audit task');
  }

  const firstAuditTaskId = withHeader.data.items[0]?.auditTaskId;
  if (typeof firstAuditTaskId !== 'string' || firstAuditTaskId.length === 0) {
    throw new Error('with header response must expose first auditTaskId');
  }

  assertEqual(withoutHeader.status, 401, 'withoutHeader.status');
  assertRecord(withoutHeader.body, 'withoutHeader.body');
  assertEqual(withoutHeader.body.success, false, 'withoutHeader.body.success');
  assertEqual(withoutHeader.body.error?.code, 'AUTH_ADMIN_SESSION_REQUIRED', 'withoutHeader.error.code');

  console.log(
    JSON.stringify(
      {
        smoke: 'admin-disability-certification-audit-read',
        baseUrl: options.baseUrl,
        path: options.path,
        withHeader: {
          status: 200,
          totalItems: withHeader.data.pagination?.totalItems ?? withHeader.data.items.length,
          firstAuditTaskId,
        },
        withoutHeader: {
          status: withoutHeader.status,
          errorCode: withoutHeader.body.error?.code,
        },
      },
      null,
      2,
    ),
  );
}

async function requestJson(baseUrl, path, init = {}) {
  const response = await requestRaw(baseUrl, path, init);

  if (response.status < 200 || response.status >= 300) {
    throw new Error(`${init.method ?? 'GET'} ${path} failed with HTTP ${response.status}: ${response.text}`);
  }

  return response.body;
}

async function requestRaw(baseUrl, path, init = {}) {
  const response = await fetch(new URL(path, baseUrl), init);
  const text = await response.text();

  return {
    status: response.status,
    text,
    body: text ? safeJsonParse(text) : null,
  };
}

function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`response is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function assertRecord(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be an object`);
  }
}

function assertArray(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array`);
  }
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label} expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
