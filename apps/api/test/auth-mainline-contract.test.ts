import assert from 'node:assert/strict';
import { AdminAuthController } from '../src/modules/apps/admin/auth/auth.controller';
import { EnterpriseAuthController } from '../src/modules/apps/enterprise/auth/auth.controller';
import { MiniappAuthController } from '../src/modules/apps/miniapp/auth/auth.controller';
import { AuthDomainService } from '../src/modules/domain/auth/auth.domain-service';
import { AuthRepository } from '../src/modules/foundation/auth/auth.repository';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

async function runAuthMainlineContract() {
  const repository = new AuthRepository();
  const domain = new AuthDomainService(repository);
  const admin = new AdminAuthController(domain);
  const enterprise = new EnterpriseAuthController(domain);
  const miniapp = new MiniappAuthController(domain);

  const enterpriseAccount = await repository.findAccountByPhone('enterprise', '13812345678');
  assert.equal(enterpriseAccount?.roleCode, EnterpriseRoleCode.Admin);

  const enterpriseLoginCode = await enterprise.sendCode({ phone: '13812345678', scene: 'login' });
  assert.equal(enterpriseLoginCode.code.length, 6);
  const enterpriseSession = await enterprise.loginWithSms({ phone: '13812345678', code: enterpriseLoginCode.code });
  assert.equal(enterpriseSession.surface, 'enterprise');
  assert.equal(enterpriseSession.companyId, 'company-demo-1');

  const adminPasswordSession = await admin.loginWithPassword({ credential: 'admin-demo-1', password: '123456' });
  assert.equal(adminPasswordSession.surface, 'admin');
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
  await miniapp.resetCurrentPassword('user-demo-1', { code: miniappResetCode.code, nextPassword: '654321' });
  const miniappResetSession = await miniapp.loginWithPassword({ phone: '13712345678', password: '654321' });
  assert.equal(miniappResetSession.userId, 'user-demo-1');
}

void runAuthMainlineContract().then(() => {
  console.log('auth mainline contract passed');
});
