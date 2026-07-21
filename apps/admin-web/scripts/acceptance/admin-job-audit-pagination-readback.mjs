const apiBaseUrl = (process.env.ADMIN_JOB_AUDIT_API_BASE_URL ?? 'http://127.0.0.1:3014').replace(/\/$/, '');
const adminToken = process.env.ADMIN_JOB_AUDIT_TOKEN ?? '';

if (!adminToken) {
  throw new Error('ADMIN_JOB_AUDIT_TOKEN is required for Bearer-authenticated job audit acceptance.');
}

async function readPage(page, pageSize) {
  const response = await fetch(
    `${apiBaseUrl}/api/v1/admin/job-posting-audit-tasks?status=pending_audit&page=${page}&pageSize=${pageSize}`,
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

  return payload.data;
}

const firstPage = await readPage(1, 1);
if (
  firstPage.pagination?.page !== 1 ||
  firstPage.pagination?.pageSize !== 1 ||
  typeof firstPage.pagination?.totalItems !== 'number' ||
  firstPage.items.length > 1
) {
  throw new Error(`Job audit first page metadata is invalid: ${JSON.stringify(firstPage.pagination)}`);
}

const emptyPage = await readPage(firstPage.pagination.totalPages + 1, 1);
if (
  emptyPage.items.length !== 0 ||
  emptyPage.pagination?.totalItems !== firstPage.pagination.totalItems
) {
  throw new Error(`Job audit empty page readback is invalid: ${JSON.stringify(emptyPage)}`);
}

console.log(`admin job audit pagination readback passed: total=${firstPage.pagination.totalItems}`);
