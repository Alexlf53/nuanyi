export const enterpriseRbacPendingMessage = '待 API 接入';

export const enterpriseRbacEndpoints = {
  accounts: '/api/v1/enterprise/accounts',
  roles: '/api/v1/enterprise/roles',
  assignRole: '/api/v1/enterprise/accounts/:accountId/role',
  enableAccount: '/api/v1/enterprise/accounts/:accountId/enable',
  disableAccount: '/api/v1/enterprise/accounts/:accountId/disable',
  resetPassword: '/api/v1/enterprise/accounts/:accountId/reset-password',
} as const;

export function getEnterpriseRbacPendingMessage() {
  return enterpriseRbacPendingMessage;
}
