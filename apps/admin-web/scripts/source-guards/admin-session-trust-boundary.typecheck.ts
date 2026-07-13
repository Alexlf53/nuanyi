import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { hasPlatformPermission } from '../../src/features/platform-pages/shared/admin-permission-facade';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');
const apiClient = read('src/features/platform-pages/shared/admin-api-client.ts');
const authClient = read('src/features/platform-pages/shared/admin-auth-client.ts');
const permissionFacade = read('src/features/platform-pages/shared/admin-permission-facade.ts');

if (!apiClient.includes('Authorization: `Bearer ${session.token}`')) {
  throw new Error('Admin API client must send the server token as a Bearer token.');
}
if (apiClient.includes('[ADMIN_SESSION_ACCOUNT_HEADER]: session.accountId') || apiClient.includes('[ADMIN_SESSION_ROLE_HEADER]: session.roleCode')) {
  throw new Error('Admin API authorization must not use accountId/roleCode headers.');
}
if (!authClient.includes('saveAdminAuthSession') || !authClient.includes('saveAdminSession(session)')) {
  throw new Error('Admin auth client must expose the API session persistence seam.');
}
if (!permissionFacade.includes('deny_when_session_permissions_absent') || permissionFacade.includes('return true;')) {
  throw new Error('Admin permission facade must fail closed when real permissions are absent.');
}
if (hasPlatformPermission(null, PlatformPermissionCode.AuditReview)) {
  throw new Error('Missing admin permissions must deny access.');
}
if (!hasPlatformPermission({ permissions: [PlatformPermissionCode.AuditReview] }, PlatformPermissionCode.AuditReview)) {
  throw new Error('Returned admin permissions must remain consumable.');
}

console.log('admin session trust boundary guard passed');
