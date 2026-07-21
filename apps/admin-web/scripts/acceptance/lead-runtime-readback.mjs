const apiBaseUrl = (process.env.ADMIN_LEAD_READBACK_API_BASE_URL ?? 'http://127.0.0.1:3001').replace(/\/$/, '');
const adminToken = process.env.ADMIN_LEAD_READBACK_TOKEN ?? '';

if (!adminToken) {
  throw new Error('ADMIN_LEAD_READBACK_TOKEN is required for Bearer-authenticated lead readback.');
}

async function requestApi(path) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const body = await response.json();

  if (!response.ok || body?.success !== true || !('data' in body)) {
    throw new Error(`Invalid API response: HTTP ${response.status} ${JSON.stringify(body)}`);
  }

  return body.data;
}

const listData = await requestApi('/api/v1/admin/application-leads?page=1&pageSize=5');
const items = Array.isArray(listData) ? listData : listData.items;

if (!Array.isArray(items)) {
  throw new Error(`Invalid lead list shape: ${JSON.stringify(listData)}`);
}

if (items.length === 0) {
  console.log(JSON.stringify({ status: 'no-leads', listReadback: 'ok', detailReadback: 'skipped' }));
  process.exit(0);
}

const leadId = items[0].leadId;
if (!leadId) {
  throw new Error(`First lead is missing leadId: ${JSON.stringify(items[0])}`);
}

const detailData = await requestApi(`/api/v1/admin/application-leads/${encodeURIComponent(leadId)}`);
if (detailData.leadId !== leadId) {
  throw new Error(`Detail leadId mismatch: expected ${leadId}, got ${detailData.leadId}`);
}

console.log(JSON.stringify({ status: 'ok', listReadback: 'ok', detailReadback: 'ok', leadId }));
