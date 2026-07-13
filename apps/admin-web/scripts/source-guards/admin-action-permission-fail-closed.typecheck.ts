import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import {
  canUseLeadActionPermission,
  hasPlatformPermission,
} from '../../src/features/platform-pages/shared/admin-permission-facade';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');
const facade = read('src/features/platform-pages/shared/admin-permission-facade.ts');
const renderer = read('src/features/platform-pages/leads/lead-pool-action-renderer.tsx');
const page = read('src/features/platform-pages/leads/leads-page.tsx');

if (!facade.includes('deny_when_session_permissions_absent') || facade.includes('return true;')) {
  throw new Error('Lead action permission facade must fail closed without real permissions.');
}
if (!renderer.includes('canUseLeadActionPermission(action, permissionSession)') || !renderer.includes('leadPoolActionMatrix[row.leadStatus].filter')) {
  throw new Error('Lead action renderer must filter every action through the permission facade.');
}
if (!page.includes('useAdminRbacVisibility') || !page.includes('permissionSession={permissionSession}')) {
  throw new Error('Lead page must pass API-backed permissions to the action renderer.');
}
[
  'getSafeLeadPoolActionErrorMessage(error)',
  'await refreshAfterAction(updatedLead)',
  'leadPoolApi.assign',
  'leadPoolApi.followup',
  'leadPoolApi.complete',
  'leadPoolApi.overrideStatus',
].forEach((token) => {
  if (!page.includes(token)) {
    throw new Error(`Lead action API/error boundary is missing: ${token}`);
  }
});
if (hasPlatformPermission(null, PlatformPermissionCode.LeadAssign)) {
  throw new Error('Missing permission session must deny lead actions.');
}
if (!canUseLeadActionPermission('assign', { permissions: [PlatformPermissionCode.LeadAssign] })) {
  throw new Error('Granted lead permission must keep the assign action available.');
}

console.log('admin action permission fail-closed guard passed');
