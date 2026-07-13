import { Inject, Injectable } from '@nestjs/common';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { createPasswordHash } from '../../../domain/auth/auth.repository';
import { PrismaService } from '../../../foundation/database/prisma.service';

@Injectable()
export class EnterpriseAccountPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(input: { companyId: string; name: string; phone: string; roleCode: EnterpriseRoleCode }) {
    const password = createPasswordHash('123456');
    return this.prisma.authAccount.create({
      data: { surface: 'enterprise', accountKey: `enterprise-${input.phone}`, phone: input.phone, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId: input.companyId, roleCode: input.roleCode, mustChangePassword: true, displayName: input.name },
    });
  }
}
