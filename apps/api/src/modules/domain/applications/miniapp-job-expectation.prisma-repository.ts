import type {
  EnterprisePublicTalentResumeExpectationDto,
  MiniappJobExpectationDto,
  MiniappJobExpectationPersistenceWriteDto,
  ResumeJobExpectationDto,
} from '@nuanyi/shared-kernel';

export interface MiniappJobExpectationRow {
  id: string;
  userId: string;
  title: string;
  standardJobCode: string | null;
  standardJobName: string;
  jobCatalogLeafId: string;
  jobCatalogLevel1Name: string;
  jobCatalogLevel2Name: string;
  provinceCode: string | null;
  provinceName: string | null;
  cityCode: string | null;
  cityName: string | null;
  salaryMin: { toNumber(): number } | null;
  salaryMax: { toNumber(): number } | null;
  cities: string[];
  salaryExpectation: string | null;
  industries: string[];
  isCurrent: boolean;
  createdAt: Date;
}

export interface MiniappJobExpectationPrismaClient {
  miniappJobExpectation: {
    findMany(args: Record<string, unknown>): Promise<MiniappJobExpectationRow[]>;
    findFirst(args: Record<string, unknown>): Promise<MiniappJobExpectationRow | null>;
    count(args: Record<string, unknown>): Promise<number>;
    create(args: Record<string, unknown>): Promise<MiniappJobExpectationRow>;
    update(args: Record<string, unknown>): Promise<MiniappJobExpectationRow>;
    updateMany(args: Record<string, unknown>): Promise<{ count: number }>;
    delete(args: Record<string, unknown>): Promise<MiniappJobExpectationRow>;
  };
  $transaction<T>(callback: (tx: MiniappJobExpectationPrismaClient) => Promise<T>): Promise<T>;
}

export class MiniappJobExpectationPrismaRepository {
  constructor(private readonly prisma: MiniappJobExpectationPrismaClient) {}

  async list(userId: string): Promise<MiniappJobExpectationDto[]> {
    const rows = await this.prisma.miniappJobExpectation.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map(toDto);
  }

  async listForEnterprisePublicResume(userId: string): Promise<EnterprisePublicTalentResumeExpectationDto[]> {
    const rows = await this.prisma.miniappJobExpectation.findMany({
      where: { userId },
      orderBy: [{ isCurrent: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
      take: 3,
    });
    return rows.map(toEnterprisePublicResumeDto);
  }

  async listForResumeSnapshot(userId: string): Promise<ResumeJobExpectationDto[]> {
    const rows = await this.prisma.miniappJobExpectation.findMany({
      where: { userId },
      orderBy: [{ isCurrent: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map(toResumeJobExpectationDto);
  }

  count(userId: string): Promise<number> {
    return this.prisma.miniappJobExpectation.count({ where: { userId } });
  }

  async findOwnerId(expectationId: string): Promise<string | null> {
    const row = await this.prisma.miniappJobExpectation.findFirst({ where: { id: expectationId } });
    return row?.userId ?? null;
  }

  async getCurrent(userId: string): Promise<MiniappJobExpectationDto | null> {
    const row = await this.prisma.miniappJobExpectation.findFirst({ where: { userId, isCurrent: true } });
    return row ? toDto(row) : null;
  }

  async create(userId: string, input: MiniappJobExpectationPersistenceWriteDto): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const count = await tx.miniappJobExpectation.count({ where: { userId } });
      if (count === 0) {
        await tx.miniappJobExpectation.create({ data: { userId, ...input, standardJobCode: input.jobCatalogLeafId, salaryExpectation: null, industries: input.industries ?? [], isCurrent: true } });
        return;
      }
      await tx.miniappJobExpectation.create({ data: { userId, ...input, standardJobCode: input.jobCatalogLeafId, salaryExpectation: null, industries: input.industries ?? [], isCurrent: false } });
    });
  }

  async update(userId: string, expectationId: string, input: MiniappJobExpectationPersistenceWriteDto): Promise<boolean> {
    const result = await this.prisma.miniappJobExpectation.updateMany({
      where: { id: expectationId, userId },
      data: { ...input, standardJobCode: input.jobCatalogLeafId, salaryExpectation: null, ...(input.industries === undefined ? {} : { industries: input.industries }) },
    });
    return result.count > 0;
  }

  async delete(userId: string, expectationId: string): Promise<boolean> {
    const row = await this.prisma.miniappJobExpectation.findFirst({ where: { id: expectationId } });
    if (!row) return false;
    if (row.userId !== userId) return false;
    await this.prisma.$transaction(async (tx) => {
      await tx.miniappJobExpectation.delete({ where: { id: expectationId } });
      if (row.isCurrent) {
        const next = await tx.miniappJobExpectation.findFirst({
          where: { userId },
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        });
        if (next) {
          await tx.miniappJobExpectation.update({ where: { id: next.id }, data: { isCurrent: true } });
        }
      }
    });
    return true;
  }

  async setCurrent(userId: string, expectationId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.miniappJobExpectation.updateMany({ where: { userId, isCurrent: true }, data: { isCurrent: false } });
      await tx.miniappJobExpectation.update({ where: { id: expectationId }, data: { isCurrent: true } });
    });
  }
}

function toDto(row: MiniappJobExpectationRow): MiniappJobExpectationDto {
  return {
    expectationId: row.id,
    jobCatalogLeafId: row.jobCatalogLeafId,
    jobCatalogLeafName: row.standardJobName,
    jobCatalogPath: [row.jobCatalogLevel1Name, row.jobCatalogLevel2Name, row.standardJobName],
    provinceCode: row.provinceCode!,
    provinceName: row.provinceName!,
    cityCode: row.cityCode!,
    cityName: row.cityName!,
    salaryMin: row.salaryMin!.toNumber(),
    salaryMax: row.salaryMax!.toNumber(),
    industries: row.industries.length > 0 ? row.industries : undefined,
    isCurrent: row.isCurrent,
    createdAt: row.createdAt.toISOString(),
  };
}

function toEnterprisePublicResumeDto(row: MiniappJobExpectationRow): EnterprisePublicTalentResumeExpectationDto {
  return {
    expectationId: row.id,
    title: row.title,
    ...(row.standardJobCode === null ? {} : { standardJobCode: row.standardJobCode }),
    standardJobName: row.standardJobName,
    cities: row.cities,
    ...(row.salaryExpectation === null ? {} : { salaryExpectation: row.salaryExpectation }),
    ...(row.salaryMin === null ? {} : { salaryMin: row.salaryMin.toNumber() }),
    ...(row.salaryMax === null ? {} : { salaryMax: row.salaryMax.toNumber() }),
    ...(row.industries.length === 0 ? {} : { industries: row.industries }),
  };
}

function toResumeJobExpectationDto(row: MiniappJobExpectationRow): ResumeJobExpectationDto {
  return {
    expectationId: row.id,
    title: row.title,
    ...(row.standardJobCode === null ? {} : { standardJobCode: row.standardJobCode }),
    standardJobName: row.standardJobName,
    provinceCode: row.provinceCode ?? undefined,
    provinceName: row.provinceName ?? undefined,
    cityCode: row.cityCode ?? undefined,
    cityName: row.cityName ?? undefined,
    salaryMin: row.salaryMin?.toNumber(),
    salaryMax: row.salaryMax?.toNumber(),
    cities: row.cities,
    ...(row.salaryExpectation === null ? {} : { salaryExpectation: row.salaryExpectation }),
    ...(row.industries.length === 0 ? {} : { industries: row.industries }),
  };
}
