import { Inject, Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';

export interface CompanyAlbumFileInput {
  uploadToken: string;
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
}

@Injectable()
export class CompanyAlbumPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  listByCompanyId(companyId: string) {
    return this.prisma.companyAlbumItem.findMany({
      where: { companyId },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: { file: true },
    });
  }

  findById(albumItemId: string) {
    return this.prisma.companyAlbumItem.findUnique({
      where: { id: albumItemId },
      include: { file: true },
    });
  }

  findByIds(albumItemIds: string[]) {
    return this.prisma.companyAlbumItem.findMany({
      where: { id: { in: albumItemIds } },
      include: { file: true },
    });
  }

  async create(companyId: string, input: CompanyAlbumFileInput) {
    return this.prisma.$transaction(async (tx) => {
      const lastItem = await tx.companyAlbumItem.findFirst({
        where: { companyId },
        orderBy: { displayOrder: 'desc' },
      });
      await tx.file.create({
        data: {
          id: input.fileId,
          fileName: input.fileName,
          mimeType: input.mimeType,
          fileSize: input.fileSize,
          publicUrl: input.fileUrl,
          ownerType: 'company',
          ownerId: companyId,
          purpose: 'company_album',
        },
      });
      return tx.companyAlbumItem.create({
        data: {
          companyId,
          fileId: input.fileId,
          uploadToken: input.uploadToken,
          displayOrder: (lastItem?.displayOrder ?? -1) + 1,
        },
        include: { file: true },
      });
    });
  }

  async delete(albumItemId: string) {
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.companyAlbumItem.delete({
        where: { id: albumItemId },
        include: { file: true },
      });
      await tx.file.delete({ where: { id: item.fileId } });
      return item;
    });
  }

  async reorder(companyId: string, albumItemIds: string[]) {
    await this.prisma.$transaction(
      albumItemIds.map((id, displayOrder) => this.prisma.companyAlbumItem.update({
        where: { id },
        data: { displayOrder },
      })),
    );
    return this.listByCompanyId(companyId);
  }
}
