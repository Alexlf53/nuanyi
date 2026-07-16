import { type Prisma } from '@prisma/client';
import { companyMemberTierOptions, type CompanyMemberTierCode } from '@nuanyi/shared-kernel';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';

interface CompanyMemberRecord {
  companyId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  tierCode: CompanyMemberTierCode;
  tierUpdatedAt: string;
}

interface CompanyMemberChangeLogRecord {
  logId: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTierCode: CompanyMemberTierCode;
  toTierCode: CompanyMemberTierCode;
}

type CompanyMemberProfileRow = Prisma.CompanyMemberProfileGetPayload<{
  select: {
    companyId: true;
    tierCode: true;
    tierUpdatedAt: true;
  };
}>;

type CompanyOnboardingTaskRow = Prisma.CompanyOnboardingAuditTaskGetPayload<{
  select: {
    id: true;
    companyId: true;
    companyName: true;
    companyShortName: true;
    unifiedSocialCreditCode: true;
    status: true;
  };
}>;

const COMPANY_MEMBER_TIER_CODE_SET = new Set(companyMemberTierOptions.map((item) => item.code));

@Injectable()
export class AdminCompanyMemberPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list(input: {
    keyword?: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: CompanyMemberRecord[]; total: number }> {
    const profiles = await this.prisma.companyMemberProfile.findMany({
      select: {
        companyId: true,
        tierCode: true,
        tierUpdatedAt: true,
      },
      orderBy: [{ tierUpdatedAt: 'desc' }, { companyId: 'asc' }],
    });
    const latestTasks = await this.loadLatestTaskMap(profiles.map((item) => item.companyId));
    const keyword = input.keyword?.trim();
    const records = profiles.flatMap((profile) => {
      const task = latestTasks.get(profile.companyId);

      if (!task || task.status !== 'approved') {
        return [];
      }
      if (
        keyword &&
        ![
          task.companyName,
          task.companyShortName,
          task.unifiedSocialCreditCode,
        ].some((value) => value.includes(keyword))
      ) {
        return [];
      }

      return [toMemberRecord(profile, task)];
    });
    const start = (input.page - 1) * input.pageSize;

    return {
      items: records.slice(start, start + input.pageSize),
      total: records.length,
    };
  }

  async getByCompanyId(companyId: string): Promise<CompanyMemberRecord> {
    const profile = await this.prisma.companyMemberProfile.findUnique({
      where: { companyId },
      select: {
        companyId: true,
        tierCode: true,
        tierUpdatedAt: true,
      },
    });

    if (!profile) {
      throw new NotFoundException('企业会员不存在');
    }

    const task = await this.prisma.companyOnboardingAuditTask.findFirst({
      where: { companyId },
      select: {
        id: true,
        companyId: true,
        companyName: true,
        companyShortName: true,
        unifiedSocialCreditCode: true,
        status: true,
      },
      orderBy: [{ latestUpdatedAt: 'desc' }, { id: 'desc' }],
    });

    if (!task || task.status !== 'approved') {
      throw new NotFoundException('企业会员不存在');
    }

    return toMemberRecord(profile, task);
  }

  async updateTier(input: {
    companyId: string;
    tierCode: CompanyMemberTierCode;
    operatorAccountId: string;
  }): Promise<CompanyMemberRecord> {
    const current = await this.getByCompanyId(input.companyId);

    if (current.tierCode === input.tierCode) {
      return current;
    }

    const operator = await this.prisma.authAccount.findUniqueOrThrow({
      where: { id: input.operatorAccountId },
      select: {
        displayName: true,
        phone: true,
      },
    });
    const operatedAt = new Date();

    await this.prisma.$transaction(async (tx) => {
      await tx.companyMemberProfile.update({
        where: { companyId: input.companyId },
        data: {
          tierCode: input.tierCode,
          tierUpdatedAt: operatedAt,
        },
      });
      await tx.companyMemberTierChangeLog.create({
        data: {
          companyId: input.companyId,
          operatorAccountId: input.operatorAccountId,
          operatorName: operator.displayName ?? operator.phone,
          fromTierCode: current.tierCode,
          toTierCode: input.tierCode,
          createdAt: operatedAt,
        },
      });
    });

    return this.getByCompanyId(input.companyId);
  }

  async listChangeLogs(input: {
    companyId: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: CompanyMemberChangeLogRecord[]; total: number }> {
    await this.getByCompanyId(input.companyId);

    const where = { companyId: input.companyId };
    const [rows, total] = await Promise.all([
      this.prisma.companyMemberTierChangeLog.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
      }),
      this.prisma.companyMemberTierChangeLog.count({ where }),
    ]);

    return {
      items: rows.map((row) => ({
        logId: row.id,
        operatorName: row.operatorName,
        operatorAccountId: row.operatorAccountId,
        operatedAt: row.createdAt.toISOString(),
        fromTierCode: this.assertTierCode(row.fromTierCode),
        toTierCode: this.assertTierCode(row.toTierCode),
      })),
      total,
    };
  }

  private async loadLatestTaskMap(companyIds: string[]): Promise<Map<string, CompanyOnboardingTaskRow>> {
    if (companyIds.length === 0) {
      return new Map();
    }

    const rows = await this.prisma.companyOnboardingAuditTask.findMany({
      where: { companyId: { in: companyIds } },
      select: {
        id: true,
        companyId: true,
        companyName: true,
        companyShortName: true,
        unifiedSocialCreditCode: true,
        status: true,
      },
      orderBy: [{ companyId: 'asc' }, { latestUpdatedAt: 'desc' }, { id: 'desc' }],
    });
    const latestTaskMap = new Map<string, CompanyOnboardingTaskRow>();

    for (const row of rows) {
      if (!latestTaskMap.has(row.companyId)) {
        latestTaskMap.set(row.companyId, row);
      }
    }

    return latestTaskMap;
  }

  private assertTierCode(value: string): CompanyMemberTierCode {
    if (!COMPANY_MEMBER_TIER_CODE_SET.has(value as CompanyMemberTierCode)) {
      throw new BadRequestException('企业会员等级不存在');
    }

    return value as CompanyMemberTierCode;
  }
}

function toMemberRecord(
  profile: CompanyMemberProfileRow,
  task: CompanyOnboardingTaskRow,
): CompanyMemberRecord {
  return {
    companyId: profile.companyId,
    companyName: task.companyName,
    companyShortName: task.companyShortName,
    unifiedSocialCreditCode: task.unifiedSocialCreditCode,
    tierCode: profile.tierCode as CompanyMemberTierCode,
    tierUpdatedAt: profile.tierUpdatedAt.toISOString(),
  };
}
