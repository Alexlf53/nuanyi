import { Inject, Injectable } from '@nestjs/common';
import { createPasswordHash } from '../../../domain/auth/auth.repository';
import { PrismaService } from '../../../foundation/database/prisma.service';
import type { AdminAccountDto, AdminAccountRoleDto } from './rbac.dto';

@Injectable()
export class AdminAccountPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list(): Promise<AdminAccountDto[]> {
    const accounts = await this.prisma.authAccount.findMany({
      where: { surface: 'admin' },
      include: {
        accountRoles: {
          include: {
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return accounts.map((account) => {
      const roles = toAccountRoles(account.accountRoles.map((item) => item.role));
      return {
        accountId: account.id,
        name: account.displayName ?? '',
        phone: account.phone,
        status: account.status === 'disabled' ? 'disabled' : 'active',
        roles,
        roleCode: roles[0]?.roleId,
      };
    });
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
          roleCode: input.roleId,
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

  private async get(accountId: string): Promise<AdminAccountDto> {
    const account = await this.prisma.authAccount.findUniqueOrThrow({
      where: { id: accountId },
      include: {
        accountRoles: {
          include: {
            role: true,
          },
        },
      },
    });
    const roles = toAccountRoles(account.accountRoles.map((item) => item.role));
    return {
      accountId: account.id,
      name: account.displayName ?? '',
      phone: account.phone,
      status: account.status === 'disabled' ? 'disabled' : 'active',
      roles,
      roleCode: roles[0]?.roleId,
    };
  }
}

function toAccountRoles(rows: Array<{ code: string; name: string; statusLabel: string | null }>): AdminAccountRoleDto[] {
  return rows.map((role) => ({
    roleId: role.code,
    roleName: role.name,
    roleStatus: role.statusLabel === '停用' ? 'disabled' : 'active',
    protected: true,
  }));
}
