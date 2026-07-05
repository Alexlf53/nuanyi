import { Module } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { DisabilityCertificationDomainService } from './disability-certification.domain-service';
import {
  createDisabilityCertificationRepositoryProviderForMode,
  DISABILITY_CERTIFICATION_PRISMA_REPOSITORY,
  seedDisabilityCertificationPrismaDevRecords,
  shouldSeedDisabilityCertificationPrismaDevRecords,
} from './disability-certification.prisma-repository';
import {
  DISABILITY_CERTIFICATION_REPOSITORY,
  DisabilityCertificationRepository,
  DisabilityCertificationRepositoryPort,
} from './disability-certification.repository';

@Module({
  providers: [
    DisabilityCertificationRepository,
    {
      provide: DISABILITY_CERTIFICATION_REPOSITORY,
      inject: [PrismaService],
      useFactory: async (prisma: PrismaService): Promise<DisabilityCertificationRepositoryPort> => {
        const decision = createDisabilityCertificationRepositoryProviderForMode(prisma);

        if (decision.provider === 'prisma' && shouldSeedDisabilityCertificationPrismaDevRecords()) {
          await seedDisabilityCertificationPrismaDevRecords(decision.repository);
        }

        return decision.repository;
      },
    },
    {
      provide: DISABILITY_CERTIFICATION_PRISMA_REPOSITORY,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService): DisabilityCertificationRepositoryPort | null => {
        const decision = createDisabilityCertificationRepositoryProviderForMode(prisma);

        return decision.provider === 'prisma' ? decision.repository : null;
      },
    },
    DisabilityCertificationDomainService,
  ],
  exports: [DisabilityCertificationDomainService, DISABILITY_CERTIFICATION_REPOSITORY],
})
export class DisabilityCertificationDomainModule {}
