import { createCompanyOnboardingPrismaRepositoryFromUnknown } from './company-onboarding.prisma-repository';
import { CompanyOnboardingRepository } from './company-onboarding.repository';

export function createCompanyOnboardingRepositoryProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): { repository: CompanyOnboardingRepository; provider: 'memory' | 'prisma' } {
  if (!env.DATABASE_URL?.trim()) {
    return {
      repository: new CompanyOnboardingRepository(),
      provider: 'memory',
    };
  }

  const prismaRepository = createCompanyOnboardingPrismaRepositoryFromUnknown(prisma);
  if (prismaRepository) {
    return {
      repository: prismaRepository,
      provider: 'prisma',
    };
  }

  return {
    repository: new CompanyOnboardingRepository(),
    provider: 'memory',
  };
}
