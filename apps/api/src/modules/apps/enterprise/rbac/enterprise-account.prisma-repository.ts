import { Inject, Injectable } from '@nestjs/common';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import type { Prisma } from '@prisma/client';
import { createPasswordHash } from '../../../foundation/auth/auth.repository';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { parseRbacRoleStatus } from '../../../foundation/auth/rbac-permission-source';
import type { EnterpriseAccountDto, EnterpriseAccountRoleDto } from './rbac.dto';

type EnterpriseAccountWithRoles = Prisma.AuthAccountGetPayload<{
  include: {
    roleBindings: {
      include: {
        role: true;
      };
    };
  };
}>;

type EnterpriseRoleRow = Prisma.RbacRoleGetPayload<{
  select: {
    code: true;
    name: true;
    statusLabel: true;
    status: true;
    dataScopeLabel: true;
  };
}>;

@Injectable()
export class EnterpriseAccountPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(input: { companyId: string; name: string; phone: string; roleId: string }) {
    const password = createPasswordHash('123456');
    const [role, company] = await Promise.all([
      this.prisma.rbacRole.findFirst({
        where: { surface: 'enterprise', code: input.roleId, OR: [{ companyId: null }, { companyId: input.companyId }] },
        select: { id: true },
      }),
      this.prisma.companyOnboardingAuditTask.findUniqueOrThrow({
        where: { companyId: input.companyId },
        select: { companyName: true },
      }),
    ]);

    if (!role) {
      throw new Error(`Enterprise role mapping missing: ${input.roleId}`);
    }

    return this.prisma.authAccount.create({
      data: {
        surface: 'enterprise',
        accountKey: `enterprise-${input.companyId}-${input.phone}`,
        phone: input.phone,
        passwordHash: password.passwordHash,
        passwordSalt: password.passwordSalt,
        status: 'active',
        companyId: input.companyId,
        registeredCompanyName: company.companyName,
        certifiedCompanyName: company.companyName,
        mustChangePassword: true,
        displayName: input.name,
        roleBindings: {
          create: [{ roleId: role.id }],
        },
      },
    });
  }

  async listPage(input: {
    companyId: string;
    keyword?: string;
    status?: 'active' | 'disabled';
    page: number;
    pageSize: number;
  }): Promise<{ items: EnterpriseAccountDto[]; totalItems: number }> {
    const where = {
      surface: 'enterprise',
      companyId: input.companyId,
      ...(input.status ? { status: input.status } : {}),
      ...(input.keyword ? {
        OR: [
          { displayName: { contains: input.keyword, mode: 'insensitive' as const } },
          { phone: { contains: input.keyword } },
        ],
      } : {}),
    };
    const [accounts, totalItems] = await Promise.all([
      this.prisma.authAccount.findMany({
        where,
      include: {
          roleBindings: enterpriseRoleBindingsForCompany(input.companyId),
      },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
      }),
      this.prisma.authAccount.count({ where }),
    ]);

    return { items: accounts.map(toAccountDto), totalItems };
  }

  async listRoles(accountId: string, companyId: string): Promise<EnterpriseAccountRoleDto[]> {
    const account = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'enterprise', companyId },
      include: {
        roleBindings: enterpriseRoleBindingsForCompany(companyId),
      },
    });

    return account ? toAccountRoles(account.roleBindings.map((item) => item.role)) : [];
  }

  async findEnterpriseAccountCompanyId(accountId: string): Promise<string | null> {
    const account = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'enterprise' },
      select: { companyId: true },
    });
    return account?.companyId ?? null;
  }

  async findName(accountId: string, companyId: string): Promise<string | null | undefined> {
    const account = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'enterprise', companyId },
      select: { displayName: true },
    });
    return account?.displayName;
  }

  async findStatus(accountId: string, companyId: string): Promise<'active' | 'disabled' | undefined> {
    const account = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'enterprise', companyId },
      select: { status: true },
    });
    return account?.status === 'disabled' ? 'disabled' : account ? 'active' : undefined;
  }

  async updateName(accountId: string, companyId: string, name: string): Promise<EnterpriseAccountDto | null> {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.authAccount.updateMany({
        where: { id: accountId, surface: 'enterprise', companyId },
        data: { displayName: name },
      });
      if (updated.count === 0) return null;
      const account = await tx.authAccount.findFirst({
        where: { id: accountId, surface: 'enterprise', companyId },
        include: { roleBindings: enterpriseRoleBindingsForCompany(companyId) },
      });
      return account ? toAccountDto(account) : null;
    });
  }

  async updateStatus(accountId: string, companyId: string, status: 'active' | 'disabled'): Promise<{ accountId: string; status: 'active' | 'disabled' } | null> {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.authAccount.updateMany({
        where: { id: accountId, surface: 'enterprise', companyId },
        data: { status },
      });
      if (updated.count === 0) return null;
      const account = await tx.authAccount.findFirst({
        where: { id: accountId, surface: 'enterprise', companyId },
        select: { id: true, status: true },
      });
      return account ? { accountId: account.id, status: account.status === 'disabled' ? 'disabled' : 'active' } : null;
    });
  }

  async isRoleBound(companyId: string, roleId: string): Promise<boolean> {
    return (await this.prisma.rbacAccountRole.count({
      where: {
        role: { surface: 'enterprise', code: roleId, OR: [{ companyId: null }, { companyId }] },
        account: { surface: 'enterprise', companyId },
      },
    })) > 0;
  }

  async replaceRoles(accountId: string, companyId: string, roleIds: string[]): Promise<EnterpriseAccountDto | null> {
    const existing = await this.prisma.authAccount.findFirst({
      where: { id: accountId, surface: 'enterprise', companyId },
      select: { id: true },
    });
    if (!existing) {
      return null;
    }

    const roles = roleIds.length > 0
      ? await this.prisma.rbacRole.findMany({
        where: {
          surface: 'enterprise',
          code: { in: roleIds },
          OR: [{ companyId: null }, { companyId }],
        },
        select: { id: true, code: true },
      })
      : [];

    if (roles.length !== roleIds.length) {
      const existingRoleCodes = new Set(roles.map((role) => role.code));
      const missingRoleId = roleIds.find((roleId) => !existingRoleCodes.has(roleId));
      throw new Error(`Enterprise role mapping missing: ${missingRoleId}`);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.rbacAccountRole.deleteMany({ where: { accountId } });
      if (roles.length > 0) {
        await tx.rbacAccountRole.createMany({
          data: roles.map((role) => ({
            accountId,
            roleId: role.id,
          })),
        });
      }
    });

    return this.get(accountId, companyId);
  }

  private async get(accountId: string, companyId: string): Promise<EnterpriseAccountDto> {
    const account = await this.prisma.authAccount.findUniqueOrThrow({
      where: { id: accountId },
      include: {
        roleBindings: enterpriseRoleBindingsForCompany(companyId),
      },
    });
    return toAccountDto(account);
  }
}

function enterpriseRoleBindingsForCompany(companyId: string) {
  return {
    where: {
      role: {
        surface: 'enterprise',
        OR: [{ companyId: null }, { companyId }],
      },
    },
    include: {
      role: true,
    },
  };
}

function toAccountDto(account: EnterpriseAccountWithRoles): EnterpriseAccountDto {
  const roles = toAccountRoles(account.roleBindings.map((item) => item.role));
  const primaryRole = roles[0];
  return {
    accountId: account.id,
    name: account.displayName ?? '',
    phone: account.phone,
    roles,
    roleName: primaryRole?.roleName ?? '',
    scopeLabel: primaryRole?.scopeLabel ?? '',
    status: account.status === 'active' ? 'active' : 'disabled',
    statusLabel: account.status === 'active' ? '启用' : '停用',
    lastActiveAtLabel: '刚刚',
  };
}

function toAccountRoles(rows: EnterpriseRoleRow[]): EnterpriseAccountRoleDto[] {
  return rows
    .map((role) => ({
      roleId: role.code,
      roleName: role.name,
      roleStatus: parseRbacRoleStatus(role.status),
      protected: Object.values(EnterpriseRoleCode).includes(role.code as EnterpriseRoleCode),
      scopeLabel: role.dataScopeLabel ?? '',
    }))
    .sort((left, right) => left.roleId.localeCompare(right.roleId));
}
