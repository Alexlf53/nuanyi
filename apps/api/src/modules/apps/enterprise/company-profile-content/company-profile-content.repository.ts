import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class CompanyProfileContentRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  find(companyId: string) { return this.prisma.companyProfileContent.findUnique({ where: { companyId } }); }
  save(companyId: string, data: { workSchedule?: object | null; benefitCodes?: string[]; introduction?: object | null; talentDevelopment?: object | null }) {
    const normalized = {
      ...data,
      workSchedule: data.workSchedule === null ? Prisma.DbNull : data.workSchedule as Prisma.InputJsonValue | undefined,
      introduction: data.introduction === null ? Prisma.DbNull : data.introduction as Prisma.InputJsonValue | undefined,
      talentDevelopment: data.talentDevelopment === null ? Prisma.DbNull : data.talentDevelopment as Prisma.InputJsonValue | undefined,
    };
    return this.prisma.companyProfileContent.upsert({ where: { companyId }, create: { companyId, ...normalized }, update: normalized });
  }
}
