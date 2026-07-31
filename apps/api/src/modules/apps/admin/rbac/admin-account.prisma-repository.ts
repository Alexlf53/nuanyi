import { PlatformRoleCode } from '@nuanyi/shared-kernel';
import type { Prisma } from '@prisma/client';
import { Inject, Injectable } from '@nestjs/common';
import { createPasswordHash } from '../../../foundation/auth/auth.repository';
import { parseRbacRoleStatus } from '../../../foundation/auth/rbac-permission-source';
import { PrismaService } from '../../../foundation/database/prisma.service';
import type { AdminAccountDto, AdminAccountRoleDto } from './rbac.dto';

type AdminAccountWithRoles = Prisma.AuthAccountGetPayload<{
  include: {
    roleBindings: {
      include: {
        role: true;
      };
    };
  };
}>;

type AdminRoleRow = Prisma.RbacRoleGetPayload<{
  select: {
    code: true;
    name: true;
    status: true;
    statusLabel: true;
  };
}>;

@Injectable()
export class AdminAccountPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listPage(input: { page: number; pageSize: number }): Promise<{ items: AdminAccountDto[]; total: number }> {
    const where = { surface: 'admin' } as const;
    const [accounts, total] = await Promise.all([
      this.prisma.authAccount.findMany({
        where,
        include: {
          roleBindings: {
            include: {
              role: true,
            },
          },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
      }),
      this.prisma.authAccount.count({ where }),
    ]);

    return { items: accounts.map(toAccountDto), total };
  }

  async create(input: { name: string; phone: string; roleId: string }): Promise<AdminAccountDto> {
    const password = createPasswordHash('123456');
    const account = await this.prisma.$transaction(async (tx) => {
      const created = await tx.authAccount.create({
        data: {
          surface: 'admin',
          accountKey: `admin-${input.phone}`,
          phone: input.phone,
          passwordHash: password.passwordHash,
          passwordSalt: password.passwordSalt,
          status: 'active',
          mustChangePassword: true,
          displayName: input.name,
        },
      });
      await tx.rbacAccountRole.create({
        data: {
          accountId: created.id,
          roleId: `platform:${input.roleId}`,
        },
      });
      return created;
    });

    return this.get(account.id);
  }

  async listRoles(accountId: string): Promise<AdminAccountRoleDto[] | null> {
    const account = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'admin' },
      include: {
        roleBindings: {
          include: {
            role: true,
          },
        },
      },
    });

    return account ? toAccountRoles(account.roleBindings.map((item) => item.role)) : null;
  }

  async replaceRoles(accountId: string, roleIds: string[]): Promise<AdminAccountDto | null> {
    const existing = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'admin' },
      select: { id: true },
    });
    if (!existing) {
      return null;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.rbacAccountRole.deleteMany({ where: { accountId } });
      if (roleIds.length > 0) {
        await tx.rbacAccountRole.createMany({
          data: roleIds.map((roleId) => ({
            accountId,
            roleId: `platform:${roleId}`,
          })),
        });
      }
    });

    return this.get(accountId);
  }

  async findName(accountId: string): Promise<string | undefined> {
    const account = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'admin' },
      select: { displayName: true },
    });
    return account?.displayName ?? undefined;
  }

  async updateName(accountId: string, name: string): Promise<AdminAccountDto | null> {
    const existing = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'admin' },
      select: { id: true },
    });
    if (!existing) {
      return null;
    }

    await this.prisma.authAccount.update({
      where: { id: accountId },
      data: { displayName: name },
    });

    return this.get(accountId);
  }

  async updateStatus(accountId: string, status: 'active' | 'disabled'): Promise<AdminAccountDto | null> {
    const existing = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'admin' },
      select: { id: true },
    });
    if (!existing) {
      return null;
    }

    await this.prisma.authAccount.update({
      where: { id: accountId },
      data: { status },
    });

    return this.get(accountId);
  }

  async delete(accountId: string): Promise<boolean> {
    const existing = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'admin' },
      select: { id: true },
    });
    if (!existing) {
      return false;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.authSession.deleteMany({ where: { accountId } });
      await tx.rbacAccountRole.deleteMany({ where: { accountId } });
      await tx.authAccount.delete({ where: { id: accountId } });
    });

    return true;
  }

  async countByRoleId(roleId: string): Promise<number> {
    return this.prisma.rbacAccountRole.count({
      where: { roleId: `platform:${roleId}` },
    });
  }

  private async get(accountId: string): Promise<AdminAccountDto> {
    const account = await this.prisma.authAccount.findUniqueOrThrow({
      where: { id: accountId },
      include: {
        roleBindings: {
          include: {
            role: true,
          },
        },
      },
    });
    return toAccountDto(account);
  }
}

function toAccountDto(account: AdminAccountWithRoles): AdminAccountDto {
  if (account.displayName === null) {
    throw new Error(`Admin account ${account.id} is missing displayName`);
  }
  const roles = toAccountRoles(account.roleBindings.map((item) => item.role));
  return {
    accountId: account.id,
    name: account.displayName,
    phone: account.phone,
    status: account.status === 'disabled' ? 'disabled' : 'active',
    statusLabel: account.status === 'disabled' ? '停用' : '启用',
    roles,
  };
}

function toAccountRoles(rows: AdminRoleRow[]): AdminAccountRoleDto[] {
  return rows
    .map((role) => ({
      roleId: role.code,
      roleName: role.name,
      roleStatus: parseRbacRoleStatus(role.status),
      statusLabel: role.status === 'disabled' ? '停用' : '启用',
      protected: Object.values(PlatformRoleCode).includes(role.code as PlatformRoleCode),
    }))
    .sort((left, right) => left.roleId.localeCompare(right.roleId));
}
