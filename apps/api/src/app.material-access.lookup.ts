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

    const disabilityDraft = await this.prisma.disabilityCertificationMaterialDraft.findUnique({
      where: { id: materialId },
      select: { id: true, userId: true, fileUrl: true },
    });
    if (disabilityDraft) {
      return {
        materialId: disabilityDraft.id,
        candidateUserId: disabilityDraft.userId,
        fileUrl: disabilityDraft.fileUrl,
      };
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

    const avatar = await this.prisma.file.findFirst({
      where: { id: materialId, ownerType: 'user', purpose: 'profile_avatar' },
      select: { id: true, ownerId: true, publicUrl: true },
    });
    if (avatar) {
      const applications = await this.prisma.application.findMany({
        where: { userId: avatar.ownerId },
        distinct: ['companyId'],
        select: { companyId: true },
      });
      return {
        materialId: avatar.id,
        candidateUserId: avatar.ownerId,
        enterpriseCompanyIds: applications.map((application) => application.companyId),
        fileUrl: avatar.publicUrl,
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

    const auditTask = await this.prisma.companyOnboardingAuditTask.findFirst({
      where: {
        companyId: companyFile.ownerId,
        OR: [
          { logoFileId: companyFile.id },
          { businessLicenseFileId: companyFile.id },
        ],
      },
      select: { id: true },
    });

    return {
      materialId: companyFile.id,
      enterpriseCompanyId: companyFile.ownerId,
      auditTaskId: auditTask?.id,
      fileUrl: companyFile.publicUrl,
    };
  }
}
