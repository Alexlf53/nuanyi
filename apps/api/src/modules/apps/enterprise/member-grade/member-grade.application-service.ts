import { companyMemberTierOptions, type CompanyMemberTierCode } from '@nuanyi/shared-kernel';
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';

const tierNames = new Map(companyMemberTierOptions.map((tier) => [tier.code, tier.name] as const));

@Injectable()
export class EnterpriseMemberGradeApplicationService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EnterpriseSessionService) private readonly enterpriseSession: EnterpriseSessionService,
  ) {}

  async getCurrent(sessionHeaders: { companyId?: string; accountId?: string }) {
    const session = this.enterpriseSession.resolve(sessionHeaders);
    const profile = await this.prisma.companyMemberProfile.findUnique({
      where: { companyId: session.companyId },
      select: { tierCode: true },
    });
    const code = (profile?.tierCode ?? 'normal') as CompanyMemberTierCode;
    const name = tierNames.get(code);
    if (!name) {
      throw new Error('企业会员等级不存在');
    }
    return { code, name };
  }
}
