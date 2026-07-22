import { Prisma } from '@prisma/client';
import { companyMemberTierOptions, type CompanyMemberTierCode } from '@nuanyi/shared-kernel';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';

interface CompanyMemberRecord {
  companyId: string;
  companyName: string;
  companyShortName: string | null;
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

interface CompanyMemberListRow {
  companyId: string;
  companyName: string;
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  tierCode: string;
  tierUpdatedAt: Date;
}

const COMPANY_MEMBER_TIER_CODE_SET = new Set(companyMemberTierOptions.map((item) => item.code));

@Injectable()
export class AdminCompanyMemberPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list(input: {
    keyword?: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: CompanyMemberRecord[]; total: number }> {
    const keyword = input.keyword?.trim();
    const keywordFilter = keyword
      ? Prisma.sql`AND (task."companyName" ILIKE ${`%${keyword}%`} OR task."companyShortName" ILIKE ${`%${keyword}%`} OR task."unifiedSocialCreditCode" ILIKE ${`%${keyword}%`})`
      : Prisma.empty;
    const latestApprovedCompanies = Prisma.sql`
      WITH latest_tasks AS (
        SELECT DISTINCT ON ("companyId")
          "companyId", "companyName", "companyShortName", "unifiedSocialCreditCode", "status"
        FROM "company_onboarding_audit_tasks"
        ORDER BY "companyId", "latestUpdatedAt" DESC, "id" DESC
      )
      SELECT profile."companyId", profile."tierCode", profile."tierUpdatedAt",
        task."companyName", task."companyShortName", task."unifiedSocialCreditCode"
      FROM "company_member_profiles" profile
      INNER JOIN latest_tasks task ON task."companyId" = profile."companyId"
      WHERE task."status" = 'approved' ${keywordFilter}
    `;
    const offset = (input.page - 1) * input.pageSize;
    const [rows, countRows] = await Promise.all([
      this.prisma.$queryRaw<CompanyMemberListRow[]>(Prisma.sql`
        ${latestApprovedCompanies}
        ORDER BY "tierUpdatedAt" DESC, "companyId" ASC
        LIMIT ${input.pageSize} OFFSET ${offset}
      `),
      this.prisma.$queryRaw<Array<{ total: bigint }>>(Prisma.sql`
        SELECT COUNT(*)::bigint AS total FROM (${latestApprovedCompanies}) members
      `),
    ]);

    return {
      items: rows.map((row) => ({
        companyId: row.companyId,
        companyName: row.companyName,
        companyShortName: row.companyShortName,
        unifiedSocialCreditCode: row.unifiedSocialCreditCode,
        tierCode: this.assertTierCode(row.tierCode),
        tierUpdatedAt: row.tierUpdatedAt.toISOString(),
      })),
      total: Number(countRows[0]?.total ?? 0),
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

  private assertTierCode(value: string): CompanyMemberTierCode {
    if (!COMPANY_MEMBER_TIER_CODE_SET.has(value as CompanyMemberTierCode)) {
      throw new BadRequestException('企业会员等级不存在');
    }

    return value as CompanyMemberTierCode;
  }
}

function toMemberRecord(
  profile: CompanyMemberProfileRow,
  task: { companyId: string; companyName: string; companyShortName: string | null; unifiedSocialCreditCode: string },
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
