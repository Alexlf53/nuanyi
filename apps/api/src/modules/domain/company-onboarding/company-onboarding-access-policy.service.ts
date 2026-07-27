import { Inject, Injectable } from '@nestjs/common';

import { PrismaService } from '../../foundation/database/prisma.service';

@Injectable()
export class CompanyOnboardingAccessPolicyService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async isCompanyApproved(companyId: string): Promise<boolean> {
    const latest = await this.prisma.companyOnboardingAuditTask.findFirst({
      where: { companyId },
      orderBy: [{ latestUpdatedAt: 'desc' }, { id: 'desc' }],
      select: { status: true },
    });

    return latest?.status === 'approved';
  }
}
