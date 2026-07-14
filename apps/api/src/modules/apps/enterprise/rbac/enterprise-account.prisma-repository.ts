import { Inject, Injectable } from '@nestjs/common';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { createPasswordHash } from '../../../domain/auth/auth.repository';
import { PrismaService } from '../../../foundation/database/prisma.service';
import type { EnterpriseAccountDto } from './rbac.dto';

@Injectable()
export class EnterpriseAccountPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(input: { companyId: string; name: string; phone: string; roleCode: EnterpriseRoleCode }) {
    const password = createPasswordHash('123456');
    const role = await this.prisma.rbacRole.findFirst({
      where: { surface: 'enterprise', code: input.roleCode },
      select: { id: true },
    });

    if (!role) {
      throw new Error(`Enterprise role mapping missing: ${input.roleCode}`);
    }

    return this.prisma.authAccount.create({
      data: {
        surface: 'enterprise',
        accountKey: `enterprise-${input.phone}`,
        phone: input.phone,
        passwordHash: password.passwordHash,
        passwordSalt: password.passwordSalt,
        status: 'active',
        companyId: input.companyId,
        roleCode: input.roleCode,
        mustChangePassword: true,
        displayName: input.name,
        roleBindings: {
          create: [{ roleId: role.id }],
        },
      },
    });
  }

  async list(companyId: string): Promise<EnterpriseAccountDto[]> {
    const accounts = await this.prisma.authAccount.findMany({
      where: { surface: 'enterprise', companyId },
      orderBy: { createdAt: 'asc' },
    });
    const roleCodes = [...new Set(accounts.map((account) => account.roleCode).filter((roleCode): roleCode is string => Boolean(roleCode)))];
    const roles = await this.prisma.rbacRole.findMany({
      where: { surface: 'enterprise', code: { in: roleCodes } },
      select: { code: true, name: true, dataScopeLabel: true },
    });
    const roleByCode = new Map(roles.map((role) => [role.code, role]));

    return accounts.map((account) => {
      const role = account.roleCode ? roleByCode.get(account.roleCode) : undefined;
      if (!role) {
        throw new Error(`Enterprise role mapping missing: ${account.roleCode ?? 'empty'}`);
      }
      return {
        accountId: account.id,
        name: account.displayName ?? '',
        phone: account.phone,
        roleName: role.name,
        scopeLabel: role.dataScopeLabel ?? '',
        statusLabel: account.status === 'active' ? '启用' : '停用',
        lastActiveAtLabel: '刚刚',
      };
    });
  }
}
