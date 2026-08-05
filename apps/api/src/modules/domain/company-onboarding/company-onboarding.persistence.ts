import { createCompanyOnboardingPrismaRepositoryFromUnknown } from './company-onboarding.prisma-repository';
import { CompanyOnboardingRepository } from './company-onboarding.repository';

export function createCompanyOnboardingRepositoryProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): { repository: CompanyOnboardingRepository; provider: 'memory' | 'prisma' } {
  if (env.NODE_ENV === 'test') {
    return {
      repository: new CompanyOnboardingRepository(),
      provider: 'memory',
    };
  }

  if (!env.DATABASE_URL?.trim()) {
    throw new Error('Company onboarding requires DATABASE_URL outside tests');
  }

  const prismaRepository = createCompanyOnboardingPrismaRepositoryFromUnknown(prisma);
  if (prismaRepository) {
    return {
      repository: prismaRepository,
      provider: 'prisma',
    };
  }

  throw new Error('Company onboarding Prisma delegates are incomplete');
}
