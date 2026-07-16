import assert from 'node:assert/strict';
import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { AuthRepository } from '../src/modules/foundation/auth/auth.repository';

async function runAuthRepositoryDevRuntimeAccessContract() {
  const repository = new AuthRepository();
  const account = await repository.findAccountByPhone('enterprise', '13812345678');
  assert.ok(account);

  const accounts = (repository as unknown as { accounts: Map<string, typeof account> }).accounts;
  accounts.set(account.id, { ...account, roleCode: EnterpriseRoleCode.Hr });

  const access = await repository.getEnterpriseRuntimeAccess(account.id, 'company-demo-1');
  assert.deepEqual(access?.roles, [EnterpriseRoleCode.Admin]);
  assert.equal(access?.permissions.includes(EnterprisePermissionCode.JobView), true);
}

void runAuthRepositoryDevRuntimeAccessContract().then(() => {
  console.log('auth repository dev runtime access contract passed');
});
