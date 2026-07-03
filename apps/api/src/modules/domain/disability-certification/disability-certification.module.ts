import { Module } from '@nestjs/common';
import { DisabilityCertificationDomainService } from './disability-certification.domain-service';
import { DisabilityCertificationRepository } from './disability-certification.repository';

@Module({
  providers: [DisabilityCertificationDomainService, DisabilityCertificationRepository],
  exports: [DisabilityCertificationDomainService],
})
export class DisabilityCertificationDomainModule {}
