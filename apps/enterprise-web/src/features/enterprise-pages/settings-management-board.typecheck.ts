import { resolveEnterpriseSettingsActionPermission } from './enterprise-action-permission-facade';

const pendingWritePermission = resolveEnterpriseSettingsActionPermission({
  disabledReason: '待 API 接入',
});

if (!pendingWritePermission.enabled) {
  throw new Error('Enterprise settings write actions must stay renderable through shared permission facade.');
}

if (pendingWritePermission.disabledReason !== '待 API 接入') {
  throw new Error('Enterprise settings write actions must expose explicit API-ready boundary copy.');
}
