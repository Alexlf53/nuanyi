import { Inject, Injectable } from '@nestjs/common';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { createPasswordHash } from '../../../domain/auth/auth.repository';
import { PrismaService } from '../../../foundation/database/prisma.service';
import type { EnterpriseAccountDto, EnterpriseAccountRoleDto } from './rbac.dto';

@Injectable()
export class EnterpriseAccountPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(input: { companyId: string; name: string; phone: string; roleCode: EnterpriseRoleCode }) {
    const password = createPasswordHash('123456');
    return this.prisma.$transaction(async (tx) => {
      const account = await tx.authAccount.create({
        data: { surface: 'enterprise', accountKey: `enterprise-${input.phone}`, phone: input.phone, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId: input.companyId, roleCode: input.roleCode, mustChangePassword: true, displayName: input.name },
      });
      await tx.rbacAccountRole.create({
        data: {
          accountId: account.id,
          roleId: `enterprise:${input.roleCode}`,
        },
      });
      return account;
    });
  }

  async list(companyId: string): Promise<EnterpriseAccountDto[]> {
    const accounts = await this.prisma.authAccount.findMany({
      where: { surface: 'enterprise', companyId },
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
      const roles = this.toAccountRoles(account.accountRoles.map((item) => item.role));
      const primaryRole = roles[0];
      return {
        accountId: account.id,
        name: account.displayName ?? '',
        phone: account.phone,
        roles,
        roleName: primaryRole?.roleName ?? '',
        scopeLabel: primaryRole?.scopeLabel ?? '',
        statusLabel: account.status === 'active' ? '启用' : '停用',
        lastActiveAtLabel: '刚刚',
      };
    });
  }

  async listRoles(accountId: string, companyId: string): Promise<EnterpriseAccountRoleDto[]> {
    const account = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'enterprise', companyId },
      include: {
        accountRoles: {
          include: {
            role: true,
          },
        },
      },
    });
    if (!account) {
      return [];
    }
    return this.toAccountRoles(account.accountRoles.map((item) => item.role));
  }

  async replaceRoles(accountId: string, companyId: string, roleCode: string | null): Promise<EnterpriseAccountDto | null> {
    const account = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'enterprise', companyId },
      select: { id: true },
    });
    if (!account) {
      return null;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.rbacAccountRole.deleteMany({ where: { accountId } });
      if (roleCode) {
        await tx.rbacAccountRole.create({
          data: {
            accountId,
            roleId: `enterprise:${roleCode}`,
          },
        });
      }
      await tx.authAccount.update({
        where: { id: accountId },
        data: { roleCode },
      });
    });

    const updated = await this.prisma.authAccount.findUnique({
      where: { id: accountId },
      include: {
        accountRoles: {
          include: {
            role: true,
          },
        },
      },
    });
    if (!updated) {
      return null;
    }
    const roles = this.toAccountRoles(updated.accountRoles.map((item) => item.role));
    const primaryRole = roles[0];

    return {
      accountId: updated.id,
      name: updated.displayName ?? '',
      phone: updated.phone,
      roles,
      roleName: primaryRole?.roleName ?? '',
      scopeLabel: primaryRole?.scopeLabel ?? '',
      statusLabel: updated.status === 'active' ? '启用' : '停用',
      lastActiveAtLabel: '刚刚',
    };
  }

  private toAccountRoles(rows: Array<{ code: string; name: string; dataScopeLabel: string | null; statusLabel: string | null }>): EnterpriseAccountRoleDto[] {
    return rows.map((role) => ({
      roleId: role.code,
      roleName: role.name,
      roleStatus: role.statusLabel === '停用' ? 'disabled' : 'active',
      protected: Object.values(EnterpriseRoleCode).includes(role.code as EnterpriseRoleCode),
      scopeLabel: role.dataScopeLabel ?? '',
    }));
  }
}
