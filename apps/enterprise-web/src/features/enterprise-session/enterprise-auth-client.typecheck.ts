import {
  enterpriseAuthActionEndpoints,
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

if (enterpriseAuthActionEndpoints.smsLogin !== '/api/v1/enterprise/auth/login/sms') {
  throw new Error('Enterprise auth client must keep the documented sms login endpoint.');
}
