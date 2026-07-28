import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { CompanyProfileContent, Prisma } from '@prisma/client';
import { CompanyIntroductionDto, CompanyWorkScheduleDto, CompanyTalentDevelopmentDto, AddressCoordinateDto } from '@nuanyi/shared-kernel';

@Injectable()
export class CompanyProfileContentRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  find(companyId: string) { return this.prisma.companyProfileContent.findUnique({ where: { companyId } }); }
  async findWithFallbackAddress(companyId: string) {
    const [content, onboarding] = await Promise.all([
      this.find(companyId),
      this.prisma.companyOnboardingAuditTask.findFirst({ where: { companyId }, orderBy: { latestUpdatedAt: 'desc' }, select: { registeredAddress: true } }),
    ]);
    return { content, address: content?.address?.trim() || onboarding?.registeredAddress.trim() || null };
  }
  save(companyId: string, data: { address?: string; location?: AddressCoordinateDto | null; workSchedule?: CompanyWorkScheduleDto | null; benefitCodes?: string[]; introduction?: CompanyIntroductionDto | null; talentDevelopment?: CompanyTalentDevelopmentDto | null }): Promise<CompanyProfileContent> {
    const { address, location, ...rest } = data;
    const normalized = {
      ...rest,
      ...(address === undefined ? {} : { address, longitude: null, latitude: null, coordinateSystem: null }),
      ...(location === undefined
        ? {}
        : {
            address: location?.address ?? null,
            longitude: location?.longitude ?? null,
            latitude: location?.latitude ?? null,
            coordinateSystem: location?.coordinateSystem ?? null,
          }),
      workSchedule: data.workSchedule === null ? Prisma.DbNull : data.workSchedule as Prisma.InputJsonValue | undefined,
      introduction: data.introduction === null ? Prisma.DbNull : data.introduction as Prisma.InputJsonValue | undefined,
      talentDevelopment: data.talentDevelopment === null ? Prisma.DbNull : data.talentDevelopment as Prisma.InputJsonValue | undefined,
    };
    return this.prisma.companyProfileContent.upsert({ where: { companyId }, create: { companyId, ...normalized }, update: normalized });
  }
}
