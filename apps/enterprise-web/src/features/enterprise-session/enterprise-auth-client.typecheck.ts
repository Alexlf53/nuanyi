import {
  enterpriseAuthActionEndpoints,
  getEnterpriseAuthFallbackHint,
} from './enterprise-auth-client';

if (enterpriseAuthActionEndpoints.passwordLogin !== '/api/v1/enterprise/auth/login/password') {
  throw new Error('Enterprise auth client must keep the documented password login seam.');
}

if (enterpriseAuthActionEndpoints.sendSmsCode !== '/api/v1/enterprise/auth/send-sms-code') {
  throw new Error('Enterprise auth client must keep the documented send-sms-code seam.');
}

if (enterpriseAuthActionEndpoints.resetPassword !== '/api/v1/enterprise/auth/reset-password') {
  throw new Error('Enterprise auth client must keep the documented reset-password seam.');
}

if (getEnterpriseAuthFallbackHint() !== '登录能力待 API 接入，当前仅支持开发演示账号。') {
  throw new Error('Enterprise auth fallback hint must stay explicit about demo-only login capability.');
}
