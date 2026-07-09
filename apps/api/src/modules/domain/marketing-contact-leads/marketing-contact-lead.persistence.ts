import type { MarketingContactLeadRepositoryPort } from './marketing-contact-lead.contracts';
import { createMarketingContactLeadPrismaRepositoryFromUnknown } from './marketing-contact-lead.prisma-repository';
import { MarketingContactLeadRepository } from './marketing-contact-lead.repository';

export function createMarketingContactLeadRepositoryProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): { repository: MarketingContactLeadRepositoryPort; provider: 'memory' | 'prisma' } {
  if (!env.DATABASE_URL?.trim()) {
    return {
      repository: new MarketingContactLeadRepository(),
      provider: 'memory',
    };
  }

  const prismaRepository = createMarketingContactLeadPrismaRepositoryFromUnknown(prisma);
  if (prismaRepository) {
    return {
      repository: prismaRepository,
      provider: 'prisma',
    };
  }

  return {
    repository: new MarketingContactLeadRepository(),
    provider: 'memory',
  };
}
