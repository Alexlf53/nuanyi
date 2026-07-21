import { Inject, Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';

const administrativeDivisionSelect = {
  code: true,
  name: true,
  level: true,
  parentCode: true,
} as const;

@Injectable()
export class AdministrativeDivisionRepository {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
  ) {}

  findActiveByCode(code: string) {
    return this.prisma.administrativeDivision.findFirst({
      where: { code, isActive: true },
      select: administrativeDivisionSelect,
    });
  }

  listActiveProvinces() {
    return this.prisma.administrativeDivision.findMany({
      where: { isActive: true, level: 1 },
      orderBy: { code: 'asc' },
      select: administrativeDivisionSelect,
    });
  }

  listActiveChildren(parentCode: string) {
    return this.prisma.administrativeDivision.findMany({
      where: { isActive: true, parentCode },
      orderBy: { code: 'asc' },
      select: administrativeDivisionSelect,
    });
  }
}
