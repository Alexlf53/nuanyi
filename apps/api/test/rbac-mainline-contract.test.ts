import assert from 'node:assert/strict';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AdminRbacApplicationService } from '../src/modules/apps/admin/rbac/rbac.application-service';
import { AdminRbacController } from '../src/modules/apps/admin/rbac/rbac.controller';
import { EnterpriseRbacApplicationService } from '../src/modules/apps/enterprise/rbac/rbac.application-service';
import { EnterpriseRbacController } from '../src/modules/apps/enterprise/rbac/rbac.controller';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';

async function runRbacMainlineContract() {
  const auditLog = new InProcessAuditLogWriter();
  const admin = new AdminRbacController(new AdminRbacApplicationService(auditLog, new AdminSessionService()));
  const enterprise = new EnterpriseRbacController(
    new EnterpriseRbacApplicationService(auditLog, new EnterpriseSessionService()),
  );

  const adminList = await admin.list();
  assert.equal(adminList.success, true);
  assert.equal(adminList.data.items.some((role) => role.roleId === PlatformRoleCode.PlatformAdmin), true);

  const saved = await admin.save(PlatformRoleCode.ServiceStaff, {
    requestContext: createRequestContext({ source: 'admin', actor: { actorId: 'admin-rbac-1', actorType: 'platform_admin', accountId: 'admin-rbac-1' }, permissions: [PlatformPermissionCode.RoleWrite] }),
  }, { permissionCodes: [PlatformPermissionCode.DashboardRead] });
  assert.deepEqual(saved.data.permissionCodes, [PlatformPermissionCode.DashboardRead]);

  const enterpriseAccounts = enterprise.listAccounts();
  assert.equal(enterpriseAccounts.data.items[0]?.phone, '13800000000');

  const enterpriseRoles = await enterprise.listRoles();
  assert.equal(enterpriseRoles.data.items.some((role) => role.roleId === 'enterprise_admin'), true);
}

void runRbacMainlineContract().then(() => {
  console.log('rbac mainline contract passed');
});
