import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const authClientSource = readFileSync(join(projectRoot, 'src/features/enterprise-session/enterprise-auth-client.ts'), 'utf8');
const sessionSource = readFileSync(join(projectRoot, 'src/features/enterprise-session/enterprise-session.ts'), 'utf8');
const loginPageSource = readFileSync(join(projectRoot, 'src/app/login/page.tsx'), 'utf8');
const smsCodeFieldSource = readFileSync(join(projectRoot, 'src/features/enterprise-auth/sms-code-field.tsx'), 'utf8');

[
  "'/api/v1/enterprise/auth/login/password'",
  "'/api/v1/enterprise/auth/login/sms'",
  "'/api/v1/enterprise/auth/send-sms-code'",
  "'/api/v1/enterprise/auth/reset-password'",
  'companyId',
  'accountId',
  'roleCode',
  'token',
].forEach((requiredToken) => {
  if (!authClientSource.includes(requiredToken)) {
    throw new Error(`Enterprise auth client must consume the API auth contract: ${requiredToken}`);
  }
});

[
  "'x-enterprise-session-company-id'",
  "'x-enterprise-session-account-id'",
  "'x-enterprise-session-role-code'",
  "throw new Error('企业登录状态缺失，请先登录')",
].forEach((requiredToken) => {
  if (!sessionSource.includes(requiredToken)) {
    throw new Error(`Enterprise session seam must retain API-backed session behavior: ${requiredToken}`);
  }
});

[
  'loginEnterpriseByPassword',
  'loginEnterpriseBySms',
  "'login'",
  "'reset'",
].forEach((requiredToken) => {
  if (!loginPageSource.includes(requiredToken)) {
    throw new Error(`Enterprise login page must use the API auth flow: ${requiredToken}`);
  }
});

[
  'getMockRoleFromPhone',
  'nuanyi_enterprise_mock_role',
  'getEnterpriseDemoSmsCode',
  'enterpriseAuthPendingMessage',
  'demoSmsCode',
].forEach((forbiddenToken) => {
  if (
    authClientSource.includes(forbiddenToken)
    || sessionSource.includes(forbiddenToken)
    || loginPageSource.includes(forbiddenToken)
  ) {
    throw new Error(`Enterprise auth flow must not retain mock success behavior: ${forbiddenToken}`);
  }
});

['value={value}', 'onChange={onChange}'].forEach((requiredToken) => {
  if (!smsCodeFieldSource.includes(requiredToken)) {
    throw new Error(`Enterprise SMS field must bind to the login form: ${requiredToken}`);
  }
});

console.log('enterprise auth API consumption boundary passed');
