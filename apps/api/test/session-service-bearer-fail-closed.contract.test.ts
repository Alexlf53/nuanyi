import assert from 'node:assert/strict';
import { UnauthorizedException } from '@nestjs/common';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { HeaderSessionAdapter, SessionAdapterPort } from '../src/modules/foundation/auth/session-adapter';

function createPoisonedAdapter(): SessionAdapterPort {
  const header = new HeaderSessionAdapter();
  return {
    resolveAdmin: (headers) => header.resolveAdmin(headers),
    resolveEnterprise: (headers) => header.resolveEnterprise(headers),
    resolveMiniapp: (headers) => header.resolveMiniapp(headers),
    async resolveEnterpriseAsync() { return null; },
    async resolveMiniappAsync() { return null; },
  };
}

async function main() {
  const adapter = createPoisonedAdapter();
  for (const credential of [{ authorization: 'Bearer invalid' }, { cookie: 'session=invalid' }]) {
    await assert.rejects(
      () => new EnterpriseSessionService(adapter).resolveAsync({
        ...credential, accountId: 'forged-account', companyId: 'forged-company', roleCode: 'enterprise_admin',
      }),
      UnauthorizedException,
    );
    await assert.rejects(
      () => new MiniappSessionService(adapter).resolveAsync({
        ...credential, accountId: 'forged-account', userId: 'forged-user',
      }),
      UnauthorizedException,
    );
  }
}

void main().then(() => console.log('session service bearer fail closed contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
