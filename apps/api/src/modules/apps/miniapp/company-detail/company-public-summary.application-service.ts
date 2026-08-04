import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';

export interface PublicCompanySummary {
  companyId: string;
  companyName: string;
  companyCertified: boolean;
  companyLogoUrl?: string;
  logoReadUrl?: string;
  logoThumbnail128Url?: string;
  logoThumbnail256Url?: string;
  companyScale?: string;
  companyIndustry?: string;
}

@Injectable()
export class MiniappCompanyPublicSummaryApplicationService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listByCompanyIds(companyIds: string[]): Promise<Map<string, PublicCompanySummary>> {
    const ids = [...new Set(companyIds.filter(Boolean))];
    if (ids.length === 0) return new Map();

    const tasks = await this.prisma.companyOnboardingAuditTask.findMany({
      where: { companyId: { in: ids }, status: 'approved' },
      orderBy: [{ companyId: 'asc' }, { latestUpdatedAt: 'desc' }, { id: 'desc' }],
      select: {
        companyId: true,
        companyName: true,
        companySize: true,
        industry: true,
        logoFileId: true,
      },
    });
    const latestTasks = tasks.filter((task, index) => index === 0 || task.companyId !== tasks[index - 1]?.companyId);
    const logoIds = latestTasks.flatMap((task) => task.logoFileId ? [task.logoFileId] : []);
    const files = logoIds.length === 0
      ? []
      : await this.prisma.file.findMany({
        where: { id: { in: logoIds }, ownerType: 'company', purpose: 'company_logo' },
        select: { id: true, ownerId: true },
      });
    const logoById = new Map(files.map((file) => [file.id, file]));
    const thumbnails = logoIds.length === 0
      ? []
      : await this.prisma.materialThumbnail.findMany({
        where: { fileId: { in: logoIds }, width: { in: [128, 256] } },
        select: { fileId: true, width: true },
      });
    const thumbnailWidthsByFileId = new Map<string, Set<number>>();
    for (const thumbnail of thumbnails) {
      const widths = thumbnailWidthsByFileId.get(thumbnail.fileId) ?? new Set<number>();
      widths.add(thumbnail.width);
      thumbnailWidthsByFileId.set(thumbnail.fileId, widths);
    }

    return new Map(latestTasks.map((task) => [task.companyId, {
      companyId: task.companyId,
      companyName: task.companyName,
      companyCertified: true,
      ...(task.logoFileId && logoById.get(task.logoFileId)?.ownerId === task.companyId
        ? {
          companyLogoUrl: `/api/v1/miniapp/companies/${encodeURIComponent(task.companyId)}/logo/file`,
          logoReadUrl: `/api/v1/miniapp/companies/${encodeURIComponent(task.companyId)}/logo/file`,
          ...(thumbnailWidthsByFileId.get(task.logoFileId)?.has(128) ? { logoThumbnail128Url: `/api/v1/miniapp/companies/${encodeURIComponent(task.companyId)}/logo/thumbnail/128` } : {}),
          ...(thumbnailWidthsByFileId.get(task.logoFileId)?.has(256) ? { logoThumbnail256Url: `/api/v1/miniapp/companies/${encodeURIComponent(task.companyId)}/logo/thumbnail/256` } : {}),
        }
        : {}),
      ...(task.companySize ? { companyScale: task.companySize } : {}),
      ...(task.industry ? { companyIndustry: task.industry } : {}),
    }]));
  }
}
