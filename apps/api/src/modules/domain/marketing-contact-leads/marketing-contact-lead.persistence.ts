import type { MarketingContactLeadRepositoryPort } from './marketing-contact-lead.contracts';
import { createMarketingContactLeadPrismaRepositoryFromUnknown } from './marketing-contact-lead.prisma-repository';
import { MarketingContactLeadRepository } from './marketing-contact-lead.repository';

export function createMarketingContactLeadRepositoryProviderForMode(
  prisma: unknown,
  env: Record<string, string | undefined> = process.env,
): { repository: MarketingContactLeadRepositoryPort; provider: 'memory' | 'prisma' } {
  if (env.NODE_ENV === 'test') {
    return {
      repository: new MarketingContactLeadRepository(),
      provider: 'memory',
    };
  }

  if (!env.DATABASE_URL?.trim()) {
    throw new Error('Marketing contact leads require DATABASE_URL outside tests');
  }

  const prismaRepository = createMarketingContactLeadPrismaRepositoryFromUnknown(prisma);
  if (prismaRepository) {
    return {
      repository: prismaRepository,
      provider: 'prisma',
    };
  }

  throw new Error('Marketing contact lead Prisma delegates are incomplete');
}
