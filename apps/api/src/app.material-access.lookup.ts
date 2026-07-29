import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from './modules/foundation/database/prisma.service';
import type {
  MaterialAccessLookupPort,
  MaterialAccessRecord,
} from './modules/foundation/files/material-access.policy';
import {
  DISABILITY_CERTIFICATION_REPOSITORY,
  type DisabilityCertificationRepositoryPort,
} from './modules/domain/disability-certification/disability-certification.repository';

@Injectable()
export class AppMaterialAccessLookup implements MaterialAccessLookupPort {
  constructor(
    @Inject(DISABILITY_CERTIFICATION_REPOSITORY)
    private readonly disabilityRepository: DisabilityCertificationRepositoryPort,
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
  ) {}

  async findMaterial(materialId: string): Promise<MaterialAccessRecord | null> {
    const disabilityMaterial = await this.disabilityRepository.findMaterialAccessById(materialId);
    if (disabilityMaterial) {
      return disabilityMaterial;
    }

    const attachment = await this.prisma.resumeAttachment.findFirst({
      where: { id: materialId },
      select: {
        id: true,
        userId: true,
        fileUrl: true,
        application: {
          select: {
            companyId: true,
          },
        },
      },
    });

    if (attachment) {
      return {
        materialId: attachment.id,
        candidateUserId: attachment.userId,
        enterpriseCompanyId: attachment.application?.companyId,
        fileUrl: attachment.fileUrl,
      };
    }

    const companyFile = await this.prisma.file.findFirst({
      where: {
        id: materialId,
        ownerType: 'company',
        purpose: { in: ['company_logo', 'business_license'] },
      },
      select: { id: true, ownerId: true, publicUrl: true },
    });

    if (!companyFile) return null;

    return {
      materialId: companyFile.id,
      enterpriseCompanyId: companyFile.ownerId,
      fileUrl: companyFile.publicUrl,
    };
  }
}
