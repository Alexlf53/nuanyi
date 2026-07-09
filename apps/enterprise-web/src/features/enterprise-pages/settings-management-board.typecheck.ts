import { resolveEnterpriseSettingsActionPermission } from './enterprise-action-permission-facade';

const pendingWritePermission = resolveEnterpriseSettingsActionPermission();

if (!pendingWritePermission.enabled) {
  throw new Error('Enterprise settings write actions must stay renderable through shared permission facade.');
}

if (pendingWritePermission.disabledReason !== undefined) {
  throw new Error('Enterprise settings write actions should allow API-first mainline without hard-coded pending copy.');
}
