import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AddressCoordinateDto,
  CompanyIntroductionDto,
  CompanyTalentDevelopmentDto,
  CompanyBenefitCode,
  CompanyWorkScheduleDto,
  PublicCompanyAlbumItemDto,
  PublicCompanyDetailContentDto,
  PublicCompanyStaticMapDto,
} from '@nuanyi/shared-kernel';
import { DEFAULT_COORDINATE_SYSTEM } from '@nuanyi/shared-kernel';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { CompanyAlbumPrismaRepository } from '../../../foundation/files/company-album.prisma-repository';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import {
  createLocationStaticMapHttpException,
  LocationStaticMapService,
} from '../../../foundation/location/location-static-map.provider';
import { CompanyProfileContentRepository } from '../../enterprise/company-profile-content/company-profile-content.repository';

const DEFAULT_STATIC_MAP_WIDTH = 640;
const DEFAULT_STATIC_MAP_HEIGHT = 360;
const DEFAULT_STATIC_MAP_MIME_TYPE = 'image/png';

@Injectable()
export class MiniappCompanyPublicDetailApplicationService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(CompanyProfileContentRepository) private readonly contentRepository: CompanyProfileContentRepository,
    @Inject(CompanyAlbumPrismaRepository) private readonly albumRepository: CompanyAlbumPrismaRepository,
    @Inject(MaterialAccessService) private readonly materialAccessService: MaterialAccessService,
    @Inject(LocationStaticMapService) private readonly staticMapService: LocationStaticMapService,
  ) {}

  async get(companyId: string): Promise<PublicCompanyDetailContentDto> {
    const publicCompany = await this.requirePublicCompany(companyId);
    const [contentWithAddress, albumItems, logoFile] = await Promise.all([
      this.contentRepository.findWithFallbackAddress(publicCompany.companyId),
      this.albumRepository.listByCompanyId(publicCompany.companyId),
      this.findPublicLogoFile(publicCompany),
    ]);
    const { content, address } = contentWithAddress;
    if (!address) throw publicCompanyNotFound();

    return {
      companyId: publicCompany.companyId,
      ...(logoFile ? {
        logoFileId: logoFile.fileId,
        logoReadUrl: `/api/v1/miniapp/companies/${encodeURIComponent(publicCompany.companyId)}/logo/file`,
        ...(logoFile.thumbnailWidths.has(128) ? { logoThumbnail128Url: `/api/v1/miniapp/companies/${encodeURIComponent(publicCompany.companyId)}/logo/thumbnail/128` } : {}),
        ...(logoFile.thumbnailWidths.has(256) ? { logoThumbnail256Url: `/api/v1/miniapp/companies/${encodeURIComponent(publicCompany.companyId)}/logo/thumbnail/256` } : {}),
      } : {}),
      address,
      workSchedule: (content?.workSchedule as unknown as CompanyWorkScheduleDto | null) ?? null,
      benefitCodes: (content?.benefitCodes ?? []) as CompanyBenefitCode[],
      introduction: (content?.introduction as unknown as CompanyIntroductionDto | null) ?? null,
      talentDevelopment: (content?.talentDevelopment as unknown as CompanyTalentDevelopmentDto | null) ?? null,
      albumItems: albumItems.map((item) => this.toAlbumItem(publicCompany.companyId, item)),
      staticMap: this.toStaticMap(publicCompany.companyId, content),
    };
  }

  async readLogoFile(companyId: string) {
    const publicCompany = await this.requirePublicCompany(companyId);
    const logoFileId = await this.findPublicLogoFileId(publicCompany);
    if (!logoFileId) throw publicCompanyNotFound();
    return this.materialAccessService.resolvePublishedCompanyLogoFile({ fileId: logoFileId });
  }

  async readLogoThumbnail(companyId: string, width: 128 | 256) {
    const publicCompany = await this.requirePublicCompany(companyId);
    const logoFileId = await this.findPublicLogoFileId(publicCompany);
    if (!logoFileId) throw publicCompanyNotFound();
    return this.materialAccessService.readDevMaterialThumbnail(logoFileId, width);
  }

  async readAlbumFile(companyId: string, albumItemId: string) {
    const publicCompany = await this.requirePublicCompany(companyId);
    const item = await this.albumRepository.findById(albumItemId);
    if (!item || item.companyId !== publicCompany.companyId) {
      throw publicCompanyNotFound();
    }
    return this.materialAccessService.resolvePublishedCompanyAlbumFile({
      fileId: item.fileId,
    });
  }

  async readStaticMap(companyId: string, input: { width: number; height: number }) {
    try {
      const publicCompany = await this.requirePublicCompany(companyId);
      const content = await this.contentRepository.find(publicCompany.companyId);
      const location = toLocation(content);
      if (!location) {
        throw publicCompanyStaticMapUnavailable();
      }
      return await this.staticMapService.renderControlled({
        cacheNamespace: 'company-public-detail',
        cacheOwnerId: publicCompany.companyId,
        longitude: location.longitude,
        latitude: location.latitude,
        coordinateSystem: location.coordinateSystem,
        width: input.width,
        height: input.height,
        zoom: 16,
      });
    } catch (error) {
      createLocationStaticMapHttpException(error);
    }
  }

  private async requirePublicCompany(companyId: string): Promise<{ companyId: string; logoFileId: string | null }> {
    const normalized = companyId.trim();
    if (!normalized) throw publicCompanyNotFound();
    const latestOnboarding = await this.prisma.companyOnboardingAuditTask.findFirst({
      where: { companyId: normalized },
      orderBy: { latestUpdatedAt: 'desc' },
      select: { authStatus: true, logoFileId: true },
    });
    if (latestOnboarding?.authStatus !== 'approved') throw publicCompanyNotFound();
    return { companyId: normalized, logoFileId: latestOnboarding.logoFileId };
  }

  private async findPublicLogoFileId(company: { companyId: string; logoFileId: string | null }): Promise<string | null> {
    if (!company.logoFileId) return null;
    const file = await this.prisma.file.findFirst({
      where: {
        id: company.logoFileId,
        ownerType: 'company',
        ownerId: company.companyId,
        purpose: 'company_logo',
      },
      select: { id: true },
    });
    if (!file) return null;
    const content = await this.prisma.materialContent.findUnique({ where: { fileId: file.id }, select: { fileId: true } });
    return content ? file.id : null;
  }

  private async findPublicLogoFile(company: { companyId: string; logoFileId: string | null }): Promise<{ fileId: string; thumbnailWidths: Set<number> } | null> {
    const fileId = await this.findPublicLogoFileId(company);
    if (!fileId) return null;
    const thumbnails = await this.prisma.materialThumbnail.findMany({
      where: { fileId, width: { in: [128, 256] } },
      select: { width: true },
    });
    return { fileId, thumbnailWidths: new Set(thumbnails.map((thumbnail) => thumbnail.width)) };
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

  private toStaticMap(
    companyId: string,
    content: Awaited<ReturnType<CompanyProfileContentRepository['find']>>,
  ): PublicCompanyStaticMapDto {
    if (!toLocation(content)) {
      return { status: 'unavailable', reason: 'COMPANY_LOCATION_MISSING' };
    }
    return {
      status: 'ready',
      readUrl: `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/static-map?width=${DEFAULT_STATIC_MAP_WIDTH}&height=${DEFAULT_STATIC_MAP_HEIGHT}`,
      width: DEFAULT_STATIC_MAP_WIDTH,
      height: DEFAULT_STATIC_MAP_HEIGHT,
      mimeType: DEFAULT_STATIC_MAP_MIME_TYPE,
    };
  }
}

function publicCompanyNotFound(): NotFoundException {
  return new NotFoundException({
    success: false,
    error: { code: 'PUBLIC_COMPANY_NOT_FOUND', message: '公开企业不存在' },
  });
}

function publicCompanyStaticMapUnavailable(): ConflictException {
  return new ConflictException({
    success: false,
    error: {
      code: 'PUBLIC_COMPANY_STATIC_MAP_UNAVAILABLE',
      message: '公开企业静态图暂不可展示',
      details: { reason: 'COMPANY_LOCATION_MISSING' },
    },
  });
}

function toLocation(
  value: Awaited<ReturnType<CompanyProfileContentRepository['find']>>,
): AddressCoordinateDto | null {
  if (!value?.address || value.longitude === null || value.latitude === null || !value.coordinateSystem) {
    return null;
  }
  if (value.coordinateSystem !== DEFAULT_COORDINATE_SYSTEM) {
    throw new Error(`Unsupported company profile coordinate system: ${value.coordinateSystem}`);
  }
  return {
    address: value.address,
    longitude: Number(value.longitude.toString()),
    latitude: Number(value.latitude.toString()),
    coordinateSystem: DEFAULT_COORDINATE_SYSTEM,
  };
}
