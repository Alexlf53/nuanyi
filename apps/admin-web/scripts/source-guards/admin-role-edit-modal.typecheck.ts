import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');
const client = read(
  'src/features/platform-pages/settings/admin-rbac-client.ts',
);
const page = read('src/features/platform-pages/settings/roles-page.tsx');

[
  'AdminRoleUpdateDto',
  'requireAdminBearer: true',
  'async detail(roleId: string)',
  'async save(payload: AdminRoleSavePayload)',
  'const { roleId, ...update } = payload',
  'JSON.stringify(update)',
  'return this.detail(roleId)',
  'createError: (message, status) => new AdminRbacApiError(message, status)',
  'roleName',
  'scopeLabel',
  'permissionCodes',
].forEach((requiredToken) => {
  if (!client.includes(requiredToken)) {
    throw new Error(
      `Admin role client must keep the formal profile update contract: ${requiredToken}`,
    );
  }
});

[
  'ADMIN_SESSION_ACCOUNT_HEADER',
  'getAdminSessionAccountId',
  'x-admin-session-account-id',
].forEach((forbiddenToken) => {
  if (client.includes(forbiddenToken)) {
    throw new Error(
      `Admin role client must use Bearer transport without legacy account headers: ${forbiddenToken}`,
    );
  }
});

[
  'adminRbacClient.detail(roleKey)',
  'scopeLabel: currentRole.scopeLabel',
  'adminRbacClient.save({',
  'setIsEditModalOpen(true)',
  "title={editingRole ? `编辑角色：${editingRole.role}` : '编辑角色'}",
  'name="roleName"',
  'name="scopeLabel"',
  'name="permissionCodes"',
  "getSafeAdminRbacErrorMessage(error, '角色详情加载失败，请稍后重试')",
  '重新加载',
  'destroyOnClose',
  'okButtonProps={{ disabled: isEditLoading || !editingRole || !canEditRoles }}',
  "messageApi.error(getSafeAdminRbacErrorMessage(error, '角色保存失败，请稍后重试'))",
].forEach((requiredToken) => {
  if (!page.includes(requiredToken)) {
    throw new Error(
      `Admin role edit modal must keep the API-backed field/error boundary: ${requiredToken}`,
    );
  }
});

if (
  page.includes("messageApi.success('角色资料已保存')") &&
  !page.includes('await refresh()')
) {
  throw new Error(
    'Admin role edit success copy must follow backend readback and permission refresh.',
  );
}

if (page.includes('disabled={editingRole.protected}')) {
  throw new Error('Protected-role edit behavior must remain owned by the API response, not a frontend shortcut.');
}

console.log('admin role edit modal runtime guard passed');
