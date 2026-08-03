import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';

export interface PublicCompanySummary {
  companyId: string;
  companyName: string;
  companyLogoUrl?: string;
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

    return new Map(latestTasks.map((task) => [task.companyId, {
      companyId: task.companyId,
      companyName: task.companyName,
      ...(task.logoFileId && logoById.get(task.logoFileId)?.ownerId === task.companyId
        ? { companyLogoUrl: `/api/v1/miniapp/companies/${encodeURIComponent(task.companyId)}/logo/file` }
        : {}),
      ...(task.companySize ? { companyScale: task.companySize } : {}),
      ...(task.industry ? { companyIndustry: task.industry } : {}),
    }]));
  }
}
