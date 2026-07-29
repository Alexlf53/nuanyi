import { Inject, Injectable } from '@nestjs/common';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { PrismaAuditLogWriter } from '../../foundation/audit-log/audit-log.prisma-writer';
import { createPasswordHash } from '../../foundation/auth/auth.repository';
import { PrismaService } from '../../foundation/database/prisma.service';
import type { MarketingContactLeadRecord } from './marketing-contact-lead.contracts';

export class MarketingContactLeadPhoneConflictError extends Error {
  constructor(readonly registrationSurface: 'enterprise' | 'miniapp') {
    super('marketing contact phone is already registered');
  }
}

@Injectable()
export class MarketingContactLeadRegistrationPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async createRegistered(
    lead: MarketingContactLeadRecord,
    input: { registrationSurface: 'enterprise' | 'miniapp'; displayName: string },
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        const existing = await tx.authAccount.findFirst({
          where: { surface: input.registrationSurface, phone: lead.phone },
          select: { id: true },
        });
        if (existing) {
          throw new MarketingContactLeadPhoneConflictError(input.registrationSurface);
        }

        const role = input.registrationSurface === 'enterprise'
          ? await tx.rbacRole.findFirst({
              where: {
                surface: 'enterprise',
                code: EnterpriseRoleCode.Admin,
                companyId: null,
                OR: [{ statusLabel: null }, { statusLabel: { not: '停用' } }],
              },
              select: { id: true },
            })
          : null;
        if (input.registrationSurface === 'enterprise' && !role) {
          throw new Error('Enterprise administrator role mapping is missing');
        }

        await tx.marketingContactLead.create({ data: toLeadCreateData(lead) });

        const password = createPasswordHash('123456');
        const account = await tx.authAccount.create({
          data: input.registrationSurface === 'enterprise'
            ? {
                surface: 'enterprise',
                accountKey: `marketing-enterprise-${lead.phone}`,
                phone: lead.phone,
                passwordHash: password.passwordHash,
                passwordSalt: password.passwordSalt,
                status: 'active',
                companyId: `marketing-company-${crypto.randomUUID()}`,
                mustChangePassword: true,
                displayName: input.displayName,
                roleBindings: { create: [{ roleId: role!.id }] },
              }
            : {
                surface: 'miniapp',
                accountKey: `marketing-miniapp-${lead.phone}`,
                phone: lead.phone,
                passwordHash: password.passwordHash,
                passwordSalt: password.passwordSalt,
                status: 'active',
                userId: `marketing-user-${crypto.randomUUID()}`,
                mustChangePassword: true,
                displayName: input.displayName,
              },
        });

        await new PrismaAuditLogWriter({ auditLog: tx.auditLog }).write({
          category: 'leadWriteActions',
          actorKind: 'system',
          resourceKind: 'lead',
          action: 'update',
          outcome: 'accepted',
          correlationId: lead.leadId,
          operatorName: account.id,
          module: '官网联系我们',
          actionLabel: '官网注册账号',
          targetObject: `线索:${lead.leadId}`,
          afterStatus: input.registrationSurface,
          result: '成功',
        });
      });
    } catch (error) {
      if (error instanceof MarketingContactLeadPhoneConflictError) {
        throw error;
      }
      if (isUniqueConstraintError(error)) {
        throw new MarketingContactLeadPhoneConflictError(input.registrationSurface);
      }
      throw error;
    }
  }
}

function toLeadCreateData(lead: MarketingContactLeadRecord) {
  return {
    id: lead.leadId,
    identity: lead.identity,
    status: lead.status,
    phone: lead.phone,
    companyName: lead.companyName ?? null,
    contactName: lead.contactName ?? null,
    position: lead.position ?? null,
    jobseekerName: lead.jobseekerName ?? null,
    selfJobSeeking: lead.selfJobSeeking ?? null,
    disabilityType: lead.disabilityType ?? null,
    disabilityLevel: lead.disabilityLevel ?? null,
    hasCertificate: lead.hasCertificate ?? null,
    statusStartedAt: new Date(lead.statusStartedAt),
    createdAt: new Date(lead.createdAt),
    updatedAt: new Date(lead.updatedAt),
  };
}

function isUniqueConstraintError(error: unknown): error is { code: string } {
  return Boolean(error && typeof error === 'object' && 'code' in error && error.code === 'P2002');
}
