const apiBaseUrl = (process.env.ADMIN_RBAC_READBACK_API_BASE_URL ?? 'http://127.0.0.1:3010').replace(/\/$/, '');
const adminAccountId = process.env.NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID ?? 'platform-rbac-e2e';
const adminRoleCode = process.env.NEXT_PUBLIC_ADMIN_SESSION_ROLE_CODE ?? 'platform_admin';
const roleId = process.env.ADMIN_RBAC_READBACK_ROLE_ID ?? 'service_staff';
const permissionCode = 'platform:dashboard:read';

async function requestApi(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      'x-admin-session-account-id': adminAccountId,
      'x-admin-session-role-code': adminRoleCode,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json();

  if (!response.ok || payload?.success !== true || !('data' in payload)) {
    throw new Error(`Invalid API response for ${method} ${path}: HTTP ${response.status} ${JSON.stringify(payload)}`);
  }

  return payload.data;
}

function findRole(data) {
  const items = Array.isArray(data) ? data : data.items;
  const role = items?.find((item) => item.roleId === roleId);
  if (!role) {
    throw new Error(`Role ${roleId} is missing from persistent RBAC list response`);
  }
  return role;
}

function assertPermission(role, expected) {
  if (!role.permissionCodes.includes(expected)) {
    throw new Error(`Role ${role.roleId} permission readback mismatch: ${JSON.stringify(role.permissionCodes)}`);
  }
}

const beforeList = await requestApi('/api/v1/admin/settings/roles');
findRole(beforeList);

await requestApi(`/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}`, {
  method: 'PUT',
  body: { permissionCodes: [permissionCode] },
});

const afterList = await requestApi('/api/v1/admin/settings/roles');
const listRole = findRole(afterList);
assertPermission(listRole, permissionCode);

const detailRole = await requestApi(`/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}`);
assertPermission(detailRole, permissionCode);

console.log(`admin RBAC role permission readback passed: ${roleId} -> ${permissionCode}`);
