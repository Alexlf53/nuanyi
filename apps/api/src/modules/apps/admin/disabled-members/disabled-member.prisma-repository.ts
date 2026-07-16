import { Prisma } from '@prisma/client';
import { disabledMemberTierOptions, type DisabledMemberTierCode } from '@nuanyi/shared-kernel';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';

interface DisabledMemberRecord {
  userId: string;
  name: string;
  disabilityType: string;
  disabilityLevel: string | null;
  certificateNumber: string;
  tierCode: DisabledMemberTierCode;
  tierUpdatedAt: string;
}

interface DisabledMemberChangeLogRecord {
  logId: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTierCode: DisabledMemberTierCode;
  toTierCode: DisabledMemberTierCode;
}

type DisabledMemberProfileRow = Prisma.DisabledMemberProfileGetPayload<{
  select: {
    userId: true;
    tierCode: true;
    tierUpdatedAt: true;
  };
}>;

interface DisabledMemberListRow {
  userId: string;
  name: string;
  disabilityType: string;
  disabilityLevel: string | null;
  certificateNumber: string;
  tierCode: string;
  tierUpdatedAt: Date;
}

const DISABLED_MEMBER_TIER_CODE_SET = new Set(disabledMemberTierOptions.map((item) => item.code));

@Injectable()
export class AdminDisabledMemberPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list(input: {
    keyword?: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: DisabledMemberRecord[]; total: number }> {
    const keyword = input.keyword?.trim();
    const keywordFilter = keyword
      ? Prisma.sql`AND (COALESCE(task."applicantRealName", task."applicantName", '') ILIKE ${`%${keyword}%`} OR task."disabilityType" ILIKE ${`%${keyword}%`} OR task."certificateNumber" ILIKE ${`%${keyword}%`})`
      : Prisma.empty;
    const latestApprovedCompanies = Prisma.sql`
      WITH latest_tasks AS (
        SELECT DISTINCT ON ("userId")
          "userId", "applicantRealName", "applicantName", "disabilityType", "disabilityLevel", "certificateNumber", "status"
        FROM "disability_certification_applications"
        ORDER BY "userId", "latestUpdatedAt" DESC, "id" DESC
      )
      SELECT profile."userId", profile."tierCode", profile."tierUpdatedAt",
        COALESCE(task."applicantRealName", task."applicantName", '') AS "name", task."disabilityType", task."disabilityLevel", task."certificateNumber"
      FROM "disabled_member_profiles" profile
      INNER JOIN latest_tasks task ON task."userId" = profile."userId"
      WHERE task."status" = 'approved' ${keywordFilter}
    `;
    const offset = (input.page - 1) * input.pageSize;
    const [rows, countRows] = await Promise.all([
      this.prisma.$queryRaw<DisabledMemberListRow[]>(Prisma.sql`
        ${latestApprovedCompanies}
        ORDER BY "tierUpdatedAt" DESC, "userId" ASC
        LIMIT ${input.pageSize} OFFSET ${offset}
      `),
      this.prisma.$queryRaw<Array<{ total: bigint }>>(Prisma.sql`
        SELECT COUNT(*)::bigint AS total FROM (${latestApprovedCompanies}) members
      `),
    ]);

    return {
      items: rows.map((row) => ({
        userId: row.userId,
        name: row.name,
        disabilityType: row.disabilityType,
        disabilityLevel: row.disabilityLevel,
        certificateNumber: row.certificateNumber,
        tierCode: this.assertTierCode(row.tierCode),
        tierUpdatedAt: row.tierUpdatedAt.toISOString(),
      })),
      total: Number(countRows[0]?.total ?? 0),
    };
  }

  async getByUserId(userId: string): Promise<DisabledMemberRecord> {
    const profile = await this.prisma.disabledMemberProfile.findUnique({
      where: { userId },
      select: {
        userId: true,
        tierCode: true,
        tierUpdatedAt: true,
      },
    });

    if (!profile) {
      throw new NotFoundException('残疾人会员不存在');
    }

    const task = await this.prisma.disabilityCertificationApplication.findFirst({
      where: { userId },
      select: {
        id: true,
        userId: true,
        applicantRealName: true,
        applicantName: true,
        disabilityType: true,
        disabilityLevel: true,
        certificateNumber: true,
        status: true,
      },
      orderBy: [{ latestUpdatedAt: 'desc' }, { id: 'desc' }],
    });

    if (!task || task.status !== 'approved') {
      throw new NotFoundException('残疾人会员不存在');
    }

    return toDisabledMemberRecord(profile, {
      userId: task.userId,
      name: task.applicantRealName ?? task.applicantName ?? '',
      disabilityType: task.disabilityType,
      disabilityLevel: task.disabilityLevel,
      certificateNumber: task.certificateNumber,
    });
  }

  async updateTier(input: {
    userId: string;
    tierCode: DisabledMemberTierCode;
    operatorAccountId: string;
  }): Promise<DisabledMemberRecord> {
    const current = await this.getByUserId(input.userId);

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
      await tx.disabledMemberProfile.update({
        where: { userId: input.userId },
        data: {
          tierCode: input.tierCode,
          tierUpdatedAt: operatedAt,
        },
      });
      await tx.disabledMemberTierChangeLog.create({
        data: {
          userId: input.userId,
          operatorAccountId: input.operatorAccountId,
          operatorName: operator.displayName ?? operator.phone,
          fromTierCode: current.tierCode,
          toTierCode: input.tierCode,
          createdAt: operatedAt,
        },
      });
    });

    return this.getByUserId(input.userId);
  }

  async listChangeLogs(input: {
    userId: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: DisabledMemberChangeLogRecord[]; total: number }> {
    await this.getByUserId(input.userId);

    const where = { userId: input.userId };
    const [rows, total] = await Promise.all([
      this.prisma.disabledMemberTierChangeLog.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
      }),
      this.prisma.disabledMemberTierChangeLog.count({ where }),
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

  private assertTierCode(value: string): DisabledMemberTierCode {
    if (!DISABLED_MEMBER_TIER_CODE_SET.has(value as DisabledMemberTierCode)) {
      throw new BadRequestException('残疾人会员等级不存在');
    }

    return value as DisabledMemberTierCode;
  }
}

function toDisabledMemberRecord(
  profile: DisabledMemberProfileRow,
  task: { userId: string; name: string; disabilityType: string; disabilityLevel: string | null; certificateNumber: string },
): DisabledMemberRecord {
  return {
    userId: profile.userId,
    name: task.name,
    disabilityType: task.disabilityType,
    disabilityLevel: task.disabilityLevel,
    certificateNumber: task.certificateNumber,
    tierCode: profile.tierCode as DisabledMemberTierCode,
    tierUpdatedAt: profile.tierUpdatedAt.toISOString(),
  };
}
