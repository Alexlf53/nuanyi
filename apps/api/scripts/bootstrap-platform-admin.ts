import { PrismaClient } from '@prisma/client';

import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

export type BootstrapInput = {
  phone: string;
  password: string;
};

export function parseBootstrapInput(environment: NodeJS.ProcessEnv): BootstrapInput {
  const phone = environment.NUNYI_PLATFORM_ADMIN_PHONE?.trim();
  const password = environment.NUNYI_PLATFORM_ADMIN_INITIAL_PASSWORD;

  if (!phone) throw new Error('NUNYI_PLATFORM_ADMIN_PHONE is required');
  if (!password) throw new Error('NUNYI_PLATFORM_ADMIN_INITIAL_PASSWORD is required');
  if (!/^1[3-9]\d{9}$/.test(phone)) throw new Error('NUNYI_PLATFORM_ADMIN_PHONE must be a valid mainland China mobile number');
  if (password.length < 6) throw new Error('NUNYI_PLATFORM_ADMIN_INITIAL_PASSWORD must be at least 6 characters');

  return { phone, password };
}

export async function bootstrapPlatformAdmin(prisma: PrismaClient, input: BootstrapInput): Promise<void> {
  const accountKey = `admin-${input.phone}`;
  const role = await prisma.rbacRole.findUnique({
    where: { surface_code: { surface: 'platform', code: 'platform_admin' } },
    select: { id: true },
  });
  if (!role) throw new Error('platform_admin role is required');

  const existing = await prisma.authAccount.findFirst({
    where: { OR: [{ phone: input.phone }, { accountKey }] },
    select: { id: true },
  });
  if (existing) throw new Error('platform admin account already exists');

  const password = createPasswordHash(input.password);
  await prisma.$transaction(async (tx) => {
    const account = await tx.authAccount.create({
      data: {
        surface: 'admin',
        accountKey,
        phone: input.phone,
        passwordHash: password.passwordHash,
        passwordSalt: password.passwordSalt,
        status: 'active',
        mustChangePassword: true,
        displayName: '平台管理员',
      },
    });
    await tx.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  });
}

async function main(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    await bootstrapPlatformAdmin(prisma, parseBootstrapInput(process.env));
    console.info('platform admin bootstrap completed');
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1]?.endsWith('bootstrap-platform-admin.ts')) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'platform admin bootstrap failed');
    process.exitCode = 1;
  });
}
