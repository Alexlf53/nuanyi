const apiBaseUrl = (process.env.ADMIN_AUTH_API_BASE_URL ?? 'http://127.0.0.1:3011').replace(/\/$/, '');
const account = 'admin-demo-1';
const mobile = '13912345678';
const defaultPassword = '123456';
const resetPassword = 'b03-auth-reset-2026';
const roleId = 'service_staff';

async function request(path, { method = 'POST', body, headers } = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : undefined;

  if (!response.ok) {
    throw new Error(`${method} ${path} failed: HTTP ${response.status} ${text}`);
  }

  return data;
}

async function sendCode(scene) {
  const result = await request('/api/v1/admin/auth/send-sms-code', {
    body: { phone: mobile, scene },
  });
  if (typeof result?.code !== 'string') {
    throw new Error(`SMS code response is invalid: ${JSON.stringify(result)}`);
  }
  return result.code;
}

async function loginByPassword(password) {
  const session = await request('/api/v1/admin/auth/login/password', {
    body: { credential: account, password },
  });
  if (
    typeof session?.accountId !== 'string'
    || typeof session?.token !== 'string'
    || !Array.isArray(session?.roles)
    || !Array.isArray(session?.permissions)
  ) {
    throw new Error(`Admin login session is invalid: ${JSON.stringify(session)}`);
  }
  return session;
}

const passwordSession = await loginByPassword(defaultPassword);
const loginCode = await sendCode('login');
const smsSession = await request('/api/v1/admin/auth/login/sms', {
  body: { phone: mobile, code: loginCode },
});

if (
  smsSession.accountId !== passwordSession.accountId
  || JSON.stringify(smsSession.roles) !== JSON.stringify(passwordSession.roles)
  || JSON.stringify(smsSession.permissions) !== JSON.stringify(passwordSession.permissions)
) {
  throw new Error(`SMS login session mismatch: ${JSON.stringify(smsSession)}`);
}

const resetCode = await sendCode('reset');
await request('/api/v1/admin/auth/reset-password', {
  body: { phone: mobile, code: resetCode, nextPassword: resetPassword },
});
const resetSession = await loginByPassword(resetPassword);

const rbacHeaders = {
  Authorization: `Bearer ${resetSession.token}`,
  'x-admin-session-account-id': resetSession.accountId,
};
const roles = await request('/api/v1/admin/settings/roles', { method: 'GET', headers: rbacHeaders });
if (roles?.success !== true || !roles?.data?.items) {
  throw new Error(`RBAC roles response is invalid: ${JSON.stringify(roles)}`);
}
if (resetSession.roles.length === 0 || resetSession.permissions.length === 0) {
  throw new Error(`Reset session permissions are invalid: ${JSON.stringify(resetSession.permissions)}`);
}
const role = roles.data.items.find((item) => item.roleId === roleId);
if (!role) {
  throw new Error(`RBAC role ${roleId} is missing`);
}

await request(`/api/v1/admin/settings/roles/${roleId}`, {
  method: 'PUT',
  headers: rbacHeaders,
  body: { permissionCodes: role.permissionCodes },
});

const restoreCode = await sendCode('reset');
await request('/api/v1/admin/auth/reset-password', {
  body: { phone: mobile, code: restoreCode, nextPassword: defaultPassword },
});

console.log(`admin auth API consumption passed: ${passwordSession.accountId} (${resetSession.roles.join(',')})`);
