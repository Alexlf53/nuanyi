import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

import { bootstrapPlatformAdmin, parseBootstrapInput } from '../scripts/bootstrap-platform-admin';
import { verifyPassword } from '../src/modules/foundation/auth/auth.repository';

async function main(): Promise<void> {
  assert.throws(
    () => parseBootstrapInput({ NUNYI_PLATFORM_ADMIN_PHONE: '15967110540' }),
    /NUNYI_PLATFORM_ADMIN_INITIAL_PASSWORD is required/,
  );
  assert.throws(
    () => parseBootstrapInput({
      NUNYI_PLATFORM_ADMIN_PHONE: '1596711054',
      NUNYI_PLATFORM_ADMIN_INITIAL_PASSWORD: '123456',
    }),
    /valid mainland China mobile number/,
  );
  assert.throws(
    () => parseBootstrapInput({
      NUNYI_PLATFORM_ADMIN_PHONE: '15967110540',
      NUNYI_PLATFORM_ADMIN_INITIAL_PASSWORD: '12345',
    }),
    /at least 6 characters/,
  );

  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  const prisma = new PrismaClient();
  const phone = `1${String(Date.now()).slice(-10)}`;
  const password = `Bootstrap-${randomUUID()}`;
  let accountId: string | undefined;
  try {
    await bootstrapPlatformAdmin(prisma, { phone, password });
    const account = await prisma.authAccount.findUniqueOrThrow({
      where: { accountKey: `admin-${phone}` },
      include: { roleBindings: { include: { role: true } } },
    });
    accountId = account.id;
    assert.equal(account.surface, 'admin');
    assert.equal(account.mustChangePassword, true);
    assert.equal(verifyPassword(password, account), true);
    assert.deepEqual(account.roleBindings.map(({ role }) => role.code), ['platform_admin']);
    await assert.rejects(() => bootstrapPlatformAdmin(prisma, { phone, password }), /already exists/);
  } finally {
    if (accountId) {
      await prisma.authSession.deleteMany({ where: { accountId } });
      await prisma.rbacAccountRole.deleteMany({ where: { accountId } });
      await prisma.authAccount.delete({ where: { id: accountId } });
    }
    await prisma.$disconnect();
  }
}

void main().then(() => console.log('platform admin bootstrap contract passed'));
