import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  CompanyIntroductionDto,
  CompanyTalentDevelopmentDto,
  CompanyBenefitCode,
  CompanyWorkScheduleDto,
  PublicCompanyAlbumItemDto,
  PublicCompanyDetailContentDto,
} from '@nuanyi/shared-kernel';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { CompanyAlbumPrismaRepository } from '../../../foundation/files/company-album.prisma-repository';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import { CompanyProfileContentRepository } from '../../enterprise/company-profile-content/company-profile-content.repository';

@Injectable()
export class MiniappCompanyPublicDetailApplicationService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(CompanyProfileContentRepository) private readonly contentRepository: CompanyProfileContentRepository,
    @Inject(CompanyAlbumPrismaRepository) private readonly albumRepository: CompanyAlbumPrismaRepository,
    @Inject(MaterialAccessService) private readonly materialAccessService: MaterialAccessService,
  ) {}

  async get(companyId: string): Promise<PublicCompanyDetailContentDto> {
    const normalizedCompanyId = await this.requirePublicCompany(companyId);
    const [content, albumItems] = await Promise.all([
      this.contentRepository.find(normalizedCompanyId),
      this.albumRepository.listByCompanyId(normalizedCompanyId),
    ]);

    return {
      companyId: normalizedCompanyId,
      workSchedule: (content?.workSchedule as unknown as CompanyWorkScheduleDto | null) ?? null,
      benefitCodes: (content?.benefitCodes ?? []) as CompanyBenefitCode[],
      introduction: (content?.introduction as unknown as CompanyIntroductionDto | null) ?? null,
      talentDevelopment: (content?.talentDevelopment as unknown as CompanyTalentDevelopmentDto | null) ?? null,
      albumItems: albumItems.map((item) => this.toAlbumItem(normalizedCompanyId, item)),
    };
  }

  async readAlbumFile(companyId: string, albumItemId: string) {
    const normalizedCompanyId = await this.requirePublicCompany(companyId);
    const item = await this.albumRepository.findById(albumItemId);
    if (!item || item.companyId !== normalizedCompanyId) {
      throw publicCompanyNotFound();
    }
    return this.materialAccessService.resolvePublishedCompanyAlbumFile({
      albumItemId: item.id,
      fileUrl: item.file.publicUrl,
    });
  }

  private async requirePublicCompany(companyId: string): Promise<string> {
    const normalized = companyId.trim();
    if (!normalized) throw publicCompanyNotFound();
    const latestOnboarding = await this.prisma.companyOnboardingAuditTask.findFirst({
      where: { companyId: normalized },
      orderBy: { latestUpdatedAt: 'desc' },
      select: { authStatus: true },
    });
    if (latestOnboarding?.authStatus !== 'approved') throw publicCompanyNotFound();
    return normalized;
  }

  private toAlbumItem(
    companyId: string,
    item: { id: string; displayOrder: number; file: { mimeType: string | null; fileSize: number | null } },
  ): PublicCompanyAlbumItemDto {
    return {
      albumItemId: item.id,
      readUrl: `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/album/${encodeURIComponent(item.id)}/file`,
      mimeType: item.file.mimeType ?? '',
      fileSize: item.file.fileSize ?? 0,
      sortOrder: item.displayOrder,
    };
  }
}

function publicCompanyNotFound(): NotFoundException {
  return new NotFoundException({
    success: false,
    error: { code: 'PUBLIC_COMPANY_NOT_FOUND', message: '公开企业不存在' },
  });
}
