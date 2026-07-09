import assert from 'node:assert/strict';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AdminRbacApplicationService } from '../src/modules/apps/admin/rbac/rbac.application-service';
import { AdminRbacController } from '../src/modules/apps/admin/rbac/rbac.controller';
import { EnterpriseRbacApplicationService } from '../src/modules/apps/enterprise/rbac/rbac.application-service';
import { EnterpriseRbacController } from '../src/modules/apps/enterprise/rbac/rbac.controller';

function runRbacMainlineContract() {
  const admin = new AdminRbacController(new AdminRbacApplicationService());
  const enterprise = new EnterpriseRbacController(new EnterpriseRbacApplicationService());

  const adminList = admin.list();
  assert.equal(adminList.success, true);
  assert.equal(adminList.data.items.some((role) => role.roleId === PlatformRoleCode.PlatformAdmin), true);

  const saved = admin.save(PlatformRoleCode.ServiceStaff, {
    permissionCodes: [PlatformPermissionCode.DashboardRead],
  });
  assert.deepEqual(saved.data.permissionCodes, [PlatformPermissionCode.DashboardRead]);

  const enterpriseAccounts = enterprise.listAccounts();
  assert.equal(enterpriseAccounts.data.items[0]?.phone, '13800000000');

  const enterpriseRoles = enterprise.listRoles();
  assert.equal(enterpriseRoles.data.items.some((role) => role.roleId === 'enterprise_admin'), true);
}

runRbacMainlineContract();
console.log('rbac mainline contract passed');
