import { Inject, Injectable } from '@nestjs/common';
import {
  MaterialAccessLookupPort,
  MaterialAccessRecord,
} from '../../foundation/files/material-access.policy';
import {
  DISABILITY_CERTIFICATION_REPOSITORY,
  DisabilityCertificationRepositoryPort,
} from './disability-certification.repository';
import { PrismaService } from '../../foundation/database/prisma.service';

@Injectable()
export class DisabilityCertificationMaterialAccessLookup implements MaterialAccessLookupPort {
  constructor(
    @Inject(DISABILITY_CERTIFICATION_REPOSITORY)
    private readonly repository: DisabilityCertificationRepositoryPort,
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
  ) {}

  async findMaterial(materialId: string): Promise<MaterialAccessRecord | null> {
    const certification = await this.repository.findMaterialAccessById(materialId);
    if (certification) return certification;
    const attachment = await this.prisma.resumeAttachment.findUnique({ where: { id: materialId } });
    return attachment ? { materialId: attachment.id, candidateUserId: attachment.userId, fileUrl: attachment.fileUrl } : null;
  }
}
