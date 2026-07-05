import { Inject, Injectable } from '@nestjs/common';
import {
  MaterialAccessLookupPort,
  MaterialAccessRecord,
} from '../../foundation/files/material-access.policy';
import {
  DISABILITY_CERTIFICATION_REPOSITORY,
  DisabilityCertificationRepositoryPort,
} from './disability-certification.repository';

@Injectable()
export class DisabilityCertificationMaterialAccessLookup implements MaterialAccessLookupPort {
  constructor(
    @Inject(DISABILITY_CERTIFICATION_REPOSITORY)
    private readonly repository: DisabilityCertificationRepositoryPort,
  ) {}

  findMaterial(materialId: string): Promise<MaterialAccessRecord | null> {
    return this.repository.findMaterialAccessById(materialId);
  }
}
