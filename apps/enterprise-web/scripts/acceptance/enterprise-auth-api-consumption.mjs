const apiBaseUrl = (process.env.ENTERPRISE_AUTH_API_BASE_URL ?? 'http://127.0.0.1:3001').replace(/\/$/, '');
const phone = '13812345678';
const defaultPassword = '123456';
const resetPassword = 'enterprise-b02-reset-2026';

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

function assertEnterpriseSession(session) {
  for (const key of ['token', 'companyId', 'accountId']) {
    if (typeof session?.[key] !== 'string' || !session[key]) {
      throw new Error(`Enterprise auth session is invalid: ${JSON.stringify(session)}`);
    }
  }
  if (!Array.isArray(session.roles) || session.roles.length === 0 || !Array.isArray(session.permissions)) {
    throw new Error(`Enterprise auth access is invalid: ${JSON.stringify(session)}`);
  }
  if ('roleCode' in session) {
    throw new Error(`Enterprise auth response must not expose roleCode: ${JSON.stringify(session)}`);
  }
  return session;
}

async function sendCode(scene) {
  const result = await request('/api/v1/enterprise/auth/send-sms-code', {
    body: { phone, scene },
  });
  if (typeof result?.code !== 'string') {
    throw new Error(`SMS code response is invalid: ${JSON.stringify(result)}`);
  }
  return result.code;
}

async function loginByPassword(password) {
  return assertEnterpriseSession(await request('/api/v1/enterprise/auth/login/password', {
    body: { phone, password },
  }));
}

const passwordSession = await loginByPassword(defaultPassword);
const loginCode = await sendCode('login');
const smsSession = assertEnterpriseSession(await request('/api/v1/enterprise/auth/login/sms', {
  body: { phone, code: loginCode },
}));

if (
  smsSession.companyId !== passwordSession.companyId
  || smsSession.accountId !== passwordSession.accountId
  || JSON.stringify(smsSession.roles) !== JSON.stringify(passwordSession.roles)
  || JSON.stringify(smsSession.permissions) !== JSON.stringify(passwordSession.permissions)
) {
  throw new Error(`SMS login session mismatch: ${JSON.stringify(smsSession)}`);
}

const resetCode = await sendCode('reset');
await request('/api/v1/enterprise/auth/reset-password', {
  body: { phone, code: resetCode, nextPassword: resetPassword },
});
const resetSession = await loginByPassword(resetPassword);

const rbacHeaders = {
  authorization: `Bearer ${resetSession.token}`,
  'x-enterprise-session-company-id': resetSession.companyId,
};
const roles = await request('/api/v1/enterprise/roles', { method: 'GET', headers: rbacHeaders });
if (!Array.isArray(roles?.data?.items)) {
  throw new Error(`Enterprise RBAC response is invalid: ${JSON.stringify(roles)}`);
}

const restoreCode = await sendCode('reset');
await request('/api/v1/enterprise/auth/reset-password', {
  body: { phone, code: restoreCode, nextPassword: defaultPassword },
});

console.log(`enterprise auth API consumption passed: ${resetSession.accountId}`);
