import assert from 'node:assert/strict';
import { AdminAuthController } from '../src/modules/apps/admin/auth/auth.controller';
import { AdminCurrentAuthIdentityApplicationService } from '../src/modules/apps/admin/auth/current-auth-identity.application-service';
import { EnterpriseAuthController } from '../src/modules/apps/enterprise/auth/auth.controller';
import { EnterpriseCurrentAuthIdentityApplicationService } from '../src/modules/apps/enterprise/auth/current-auth-identity.application-service';
import { MiniappAuthController } from '../src/modules/apps/miniapp/auth/auth.controller';
import { AuthDomainService } from '../src/modules/domain/auth/auth.domain-service';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { AuthRepository } from '../src/modules/foundation/auth/auth.repository';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  PlatformPermissionCode,
  PlatformRoleCode,
} from '@nuanyi/shared-kernel';
import type { RbacPermissionSourcePort } from '../src/modules/foundation/auth/rbac-permission-source';

const loginPermissionSource: Pick<RbacPermissionSourcePort, 'listActiveRolesForAccount'> = {
  async listActiveRolesForAccount(input) {
    if (input.surface === 'enterprise') {
      return [{
        roleId: EnterpriseRoleCode.Hr,
        roleName: '招聘专员',
        memberCount: 1,
        protected: true,
        roleStatus: 'active',
        permissionCodes: [EnterprisePermissionCode.JobView],
        updatedAtLabel: '刚刚',
      }];
    }

    return [{
      roleId: PlatformRoleCode.Auditor,
      roleName: '审核员',
      memberCount: 1,
      protected: true,
      roleStatus: 'active',
      permissionCodes: [PlatformPermissionCode.AuditRead],
      updatedAtLabel: '刚刚',
    }];
  },
};

async function runAuthMainlineContract() {
  const repository = new AuthRepository();
  const domain = new AuthDomainService(repository, loginPermissionSource);
  const adminSessions = new AdminSessionService();
  const enterpriseSessions = new EnterpriseSessionService();
  const admin = new AdminAuthController(
    domain,
    adminSessions,
    new AdminCurrentAuthIdentityApplicationService(domain, adminSessions),
  );
  const enterprise = new EnterpriseAuthController(
    domain,
    enterpriseSessions,
    new EnterpriseCurrentAuthIdentityApplicationService(domain, enterpriseSessions),
  );
  const miniapp = new MiniappAuthController(domain, new MiniappSessionService());

  const enterpriseLoginCode = await enterprise.sendCode({ phone: '13812345678', scene: 'login' });
  assert.equal(enterpriseLoginCode.code.length, 6);
  const enterpriseSession = await enterprise.loginWithSms({ phone: '13812345678', code: enterpriseLoginCode.code });
  assert.equal(enterpriseSession.surface, 'enterprise');
  assert.equal(enterpriseSession.companyId, 'company-demo-1');
  assert.equal(enterpriseSession.registeredCompanyName, '暖益演示企业');
  assert.equal(enterpriseSession.certifiedCompanyName, '暖益演示企业');
  assert.equal(enterpriseSession.accountName, '企业演示账号');
  assert.deepEqual(enterpriseSession.roles, [EnterpriseRoleCode.Hr]);
  assert.deepEqual(enterpriseSession.permissions, [EnterprisePermissionCode.JobView]);
  assert.equal('roleCode' in enterpriseSession, false);

  const adminPasswordSession = await admin.loginWithPassword({ credential: 'admin-demo-1', password: '123456' });
  assert.equal(adminPasswordSession.surface, 'admin');
  assert.deepEqual(adminPasswordSession.roles, [PlatformRoleCode.Auditor]);
  assert.deepEqual(adminPasswordSession.permissions, [PlatformPermissionCode.AuditRead]);
  assert.equal('roleCode' in adminPasswordSession, false);
  const adminLegacyLoginSession = await admin.login({ credential: 'admin-demo-1', password: '123456' });
  assert.equal(adminLegacyLoginSession.surface, 'admin');

  const adminResetCode = await admin.sendCode({ phone: '13912345678', scene: 'reset' });
  await admin.resetPassword({ phone: '13912345678', code: adminResetCode.code, nextPassword: '654321' });
  const adminResetSession = await admin.loginWithPassword({ credential: '13912345678', password: '654321' });
  assert.equal(adminResetSession.surface, 'admin');

  const miniappPasswordSession = await miniapp.loginWithPassword({ phone: '13712345678', password: '123456' });
  assert.equal(miniappPasswordSession.surface, 'miniapp');
  assert.equal(miniappPasswordSession.userId, 'user-demo-1');

  const miniappResetCode = await miniapp.sendCode({ phone: '13712345678', scene: 'reset' });
  await miniapp.resetCurrentPassword({
    requestContext: createRequestContext({
      source: 'miniapp',
      actor: {
        actorId: miniappPasswordSession.accountId,
        actorType: 'miniapp_user',
        accountId: miniappPasswordSession.accountId,
        userId: 'user-demo-1',
      },
    }),
  }, { code: miniappResetCode.code, nextPassword: '654321' });
  const miniappResetSession = await miniapp.loginWithPassword({ phone: '13712345678', password: '654321' });
  assert.equal(miniappResetSession.userId, 'user-demo-1');
}

void runAuthMainlineContract().then(() => {
  console.log('auth mainline contract passed');
});
