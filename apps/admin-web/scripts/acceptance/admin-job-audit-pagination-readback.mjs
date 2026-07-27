const apiBaseUrl = (process.env.ADMIN_JOB_AUDIT_API_BASE_URL ?? 'http://127.0.0.1:3014').replace(/\/$/, '');
const adminToken = process.env.ADMIN_JOB_AUDIT_TOKEN ?? '';

if (!adminToken) {
  throw new Error('ADMIN_JOB_AUDIT_TOKEN is required for Bearer-authenticated job audit acceptance.');
}

async function readPage({ status, keyword, page, pageSize }) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (status) params.set('status', status);
  if (keyword) params.set('keyword', keyword);
  const response = await fetch(
    `${apiBaseUrl}/api/v1/admin/job-posting-audit-tasks?${params}`,
    {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    },
  );
  const payload = await response.json();

  if (!response.ok || payload?.success !== true || !Array.isArray(payload?.data?.items)) {
    throw new Error(`Job audit page read failed: HTTP ${response.status} ${JSON.stringify(payload)}`);
  }

  const counts = payload.data.statusCounts;
  if (
    !counts
    || !Object.values(counts).every((value) => Number.isInteger(value) && value >= 0)
    || !['total', 'pending_audit', 'approved', 'audit_rejected'].every((key) => Object.hasOwn(counts, key))
  ) {
    throw new Error(`Job audit statusCounts contract is invalid: ${JSON.stringify(counts)}`);
  }

  return payload.data;
}

const query = { keyword: process.env.ADMIN_JOB_AUDIT_KEYWORD ?? '', pageSize: 1 };
const firstPage = await readPage({ ...query, status: 'pending_audit', page: 1 });
if (
  firstPage.pagination?.page !== 1 ||
  firstPage.pagination?.pageSize !== 1 ||
  typeof firstPage.pagination?.totalItems !== 'number' ||
  firstPage.items.length > 1
) {
  throw new Error(`Job audit first page metadata is invalid: ${JSON.stringify(firstPage.pagination)}`);
}

const emptyPage = await readPage({ ...query, status: 'pending_audit', page: firstPage.pagination.totalPages + 1 });
if (
  emptyPage.items.length !== 0 ||
  emptyPage.pagination?.totalItems !== firstPage.pagination.totalItems
) {
  throw new Error(`Job audit empty page readback is invalid: ${JSON.stringify(emptyPage)}`);
}

for (const status of ['approved', 'audit_rejected']) {
  const statusPage = await readPage({ ...query, status, page: 1 });
  if (JSON.stringify(statusPage.statusCounts) !== JSON.stringify(firstPage.statusCounts)) {
    throw new Error(`Job audit statusCounts changed with status=${status}: ${JSON.stringify(statusPage.statusCounts)}`);
  }
}

const allPage = await readPage({ ...query, page: 1 });
if (JSON.stringify(allPage.statusCounts) !== JSON.stringify(firstPage.statusCounts)) {
  throw new Error(`Job audit statusCounts changed with all-tab query: ${JSON.stringify(allPage.statusCounts)}`);
}

const secondPage = await readPage({ ...query, status: 'pending_audit', page: 2 });
if (JSON.stringify(secondPage.statusCounts) !== JSON.stringify(firstPage.statusCounts)) {
  throw new Error(`Job audit statusCounts changed with page=2: ${JSON.stringify(secondPage.statusCounts)}`);
}

console.log(`admin job audit pagination/counts readback passed: total=${firstPage.pagination.totalItems}`);
