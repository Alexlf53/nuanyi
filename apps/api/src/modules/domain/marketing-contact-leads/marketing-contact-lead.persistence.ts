import type { MarketingContactLeadRepositoryPort } from './marketing-contact-lead.contracts';
import { MarketingContactLeadPrismaRepository, PrismaMarketingContactLeadClient } from './marketing-contact-lead.prisma-repository';
import { MarketingContactLeadRepository } from './marketing-contact-lead.repository';

export function createMarketingContactLeadRepositoryProviderForMode(
  prisma: PrismaMarketingContactLeadClient,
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

  return { repository: new MarketingContactLeadPrismaRepository(prisma), provider: 'prisma' };
}
