import { companyMemberTierOptions, type CompanyMemberTierCode, type CompanyMemberTierDto } from '@nuanyi/shared-kernel';
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';

const tierNames = new Map(companyMemberTierOptions.map((tier) => [tier.code, tier.name] as const));

@Injectable()
export class EnterpriseMemberGradeApplicationService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(EnterpriseSessionService) private readonly enterpriseSession: EnterpriseSessionService,
  ) {}

  async getCurrent(requestContext: RequestContext): Promise<CompanyMemberTierDto> {
    const session = this.enterpriseSession.fromRequestContext(requestContext);
    const code = await this.resolveCompanyMemberTierCode(session.companyId);
    const name = tierNames.get(code);
    if (!name) {
      throw new Error('企业会员等级不存在');
    }
    return { code, name };
  }

  private async resolveCompanyMemberTierCode(companyId: string): Promise<CompanyMemberTierCode> {
    if (!process.env.DATABASE_URL?.trim()) {
      return 'normal';
    }

    const profile = await this.prisma.companyMemberProfile.findUnique({
      where: { companyId },
      select: { tierCode: true },
    });

    return (profile?.tierCode ?? 'normal') as CompanyMemberTierCode;
  }
}
