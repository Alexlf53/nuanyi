import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import type {
  JobCatalogLeafSearchDto,
  JobCatalogTreeDto,
} from '@nuanyi/shared-kernel';
import { PrismaService } from '../../../foundation/database/prisma.service';

@Injectable()
export class EnterpriseJobCatalogApplicationService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async tree(): Promise<JobCatalogTreeDto> {
    const rows = await this.prisma.jobCatalogLeaf.findMany({
      orderBy: [
        { level1Order: 'asc' },
        { level2Order: 'asc' },
        { leafOrder: 'asc' },
      ],
      select: {
        id: true,
        level1Name: true,
        level2Name: true,
        name: true,
      },
    });

    const categories = new Map<
      string,
      {
        name: string;
        categories: Map<
          string,
          { name: string; leaves: Array<{ id: string; name: string }> }
        >;
      }
    >();
    for (const row of rows) {
      let level1 = categories.get(row.level1Name);
      if (!level1) {
        level1 = { name: row.level1Name, categories: new Map() };
        categories.set(row.level1Name, level1);
      }
      let level2 = level1.categories.get(row.level2Name);
      if (!level2) {
        level2 = { name: row.level2Name, leaves: [] };
        level1.categories.set(row.level2Name, level2);
      }
      level2.leaves.push({ id: row.id, name: row.name });
    }

    return {
      categories: [...categories.values()].map((level1) => ({
        name: level1.name,
        categories: [...level1.categories.values()],
      })),
    };
  }

  async leaves(
    keyword: string | undefined,
    limit: string | undefined,
  ): Promise<JobCatalogLeafSearchDto> {
    const normalizedKeyword = keyword?.trim();
    const normalizedLimit = limit === undefined ? 50 : Number(limit);
    if (
      !Number.isInteger(normalizedLimit) ||
      normalizedLimit < 1 ||
      normalizedLimit > 100
    ) {
      throw new BadRequestException('职位库搜索数量不合法');
    }

    const rows = await this.prisma.jobCatalogLeaf.findMany({
      where: normalizedKeyword
        ? { name: { contains: normalizedKeyword, mode: 'insensitive' } }
        : undefined,
      orderBy: [
        { level1Order: 'asc' },
        { level2Order: 'asc' },
        { leafOrder: 'asc' },
      ],
      take: normalizedLimit,
      select: {
        id: true,
        level1Name: true,
        level2Name: true,
        name: true,
      },
    });

    return {
      items: rows.map((row) => ({
        id: row.id,
        name: row.name,
        level1Name: row.level1Name,
        level2Name: row.level2Name,
      })),
    };
  }

  async search(query: {
    keyword?: string;
    level1Name?: string;
    level2Name?: string;
    page?: string;
    pageSize?: string;
  }) {
    const page = query.page === undefined ? 1 : Number(query.page);
    const pageSize = query.pageSize === undefined ? 20 : Number(query.pageSize);
    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(pageSize) ||
      pageSize < 1 ||
      pageSize > 100
    ) {
      throw new BadRequestException('职位库分页参数无效');
    }
    const keyword = query.keyword?.trim();
    const level1Name = query.level1Name?.trim();
    const level2Name = query.level2Name?.trim();
    const where = {
      ...(keyword
        ? { name: { contains: keyword, mode: 'insensitive' as const } }
        : {}),
      ...(level1Name ? { level1Name } : {}),
      ...(level2Name ? { level2Name } : {}),
    };
    const orderBy = [
      { level1Order: 'asc' as const },
      { level2Order: 'asc' as const },
      { leafOrder: 'asc' as const },
    ];
    const [items, total] = await Promise.all([
      this.prisma.jobCatalogLeaf.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.jobCatalogLeaf.count({ where }),
    ]);
    return {
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        level1Name: item.level1Name,
        level2Name: item.level2Name,
      })),
      pagination: { page, pageSize, total },
    };
  }

  async requireLeaf(id: string) {
    const leaf = await this.prisma.jobCatalogLeaf.findUnique({
      where: { id },
      select: { id: true, name: true },
    });
    if (!leaf) {
      throw new BadRequestException('职位库叶子职位不存在');
    }
    return leaf;
  }
}
