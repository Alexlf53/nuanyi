import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';

@Injectable()
export class DisabilityCertificationMaterialDraftRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.disabilityCertificationMaterialDraft.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
  }

  findById(userId: string, id: string) {
    return this.prisma.disabilityCertificationMaterialDraft.findFirst({ where: { userId, id } });
  }

  async initializeFromRejectedCertification(
    userId: string,
    materials: Array<{
      materialId: string;
      materialType: string;
      fileName: string;
      fileUrl: string;
      mimeType?: string;
      fileSize?: number;
    }>,
  ) {
    await this.prisma.$transaction(async (tx) => {
      const initialized = await tx.disabilityCertificationMaterialDraftSession.createMany({
        data: { userId },
        skipDuplicates: true,
      });
      if (initialized.count === 0) return;

      await tx.disabilityCertificationMaterialDraft.createMany({
        data: materials.map((material) => ({
          id: material.materialId,
          userId,
          materialType: material.materialType,
          fileName: material.fileName,
          fileUrl: material.fileUrl,
          mimeType: material.mimeType ?? null,
          fileSize: material.fileSize ?? null,
          uploadToken: `rejected-material-${material.materialId}`,
        })),
      });
    });

    return this.list(userId);
  }

  async replace(input: {
    id: string;
    userId: string;
    materialType: string;
    fileName: string;
    fileUrl: string;
    mimeType: string;
    fileSize: number;
    uploadToken: string;
    replaceMaterialId?: string;
  }) {
    await this.prisma.$transaction(async (tx) => {
      if (input.replaceMaterialId) {
        await tx.disabilityCertificationMaterialDraft.deleteMany({
          where: { id: input.replaceMaterialId, userId: input.userId },
        });
        await tx.file.deleteMany({ where: { id: input.replaceMaterialId, ownerId: input.userId } });
      } else if (input.materialType !== 'supplementary') {
        const existing = await tx.disabilityCertificationMaterialDraft.findMany({
          where: { userId: input.userId, materialType: input.materialType },
          select: { id: true },
        });
        await tx.disabilityCertificationMaterialDraft.deleteMany({
          where: { id: { in: existing.map((item) => item.id) } },
        });
        await tx.file.deleteMany({ where: { id: { in: existing.map((item) => item.id) }, ownerId: input.userId } });
      }
      await tx.disabilityCertificationMaterialDraft.create({
        data: {
          id: input.id,
          userId: input.userId,
          materialType: input.materialType,
          fileName: input.fileName,
          fileUrl: input.fileUrl,
          mimeType: input.mimeType,
          fileSize: input.fileSize,
          uploadToken: input.uploadToken,
        },
      });
      await tx.file.upsert({
        where: { id: input.id },
        create: {
          id: input.id, fileName: input.fileName, mimeType: input.mimeType, fileSize: input.fileSize,
          publicUrl: input.fileUrl, ownerType: 'user', ownerId: input.userId, purpose: 'disability_certificate',
        },
        update: {
          fileName: input.fileName, mimeType: input.mimeType, fileSize: input.fileSize,
          publicUrl: input.fileUrl, ownerType: 'user', ownerId: input.userId, purpose: 'disability_certificate',
        },
      });
    });
  }

  async delete(userId: string, id: string) {
    const draft = await this.findById(userId, id);
    if (!draft) return null;
    await this.prisma.$transaction([
      this.prisma.disabilityCertificationMaterialDraft.delete({ where: { id } }),
      this.prisma.file.deleteMany({ where: { id, ownerId: userId } }),
    ]);
    return draft;
  }

  async clear(userId: string) {
    await this.prisma.$transaction([
      this.prisma.disabilityCertificationMaterialDraft.deleteMany({ where: { userId } }),
      this.prisma.disabilityCertificationMaterialDraftSession.deleteMany({ where: { userId } }),
    ]);
  }
}
