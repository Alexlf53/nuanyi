import type {
  MarketingContactLeadFollowRecord,
  MarketingContactLeadListQuery,
  MarketingContactLeadRecord,
  MarketingContactLeadRepositoryPort,
} from './marketing-contact-lead.contracts';

export class MarketingContactLeadRepository implements MarketingContactLeadRepositoryPort {
  private readonly leads = new Map<string, MarketingContactLeadRecord>();

  async create(lead: MarketingContactLeadRecord): Promise<MarketingContactLeadRecord> {
    this.leads.set(lead.leadId, lead);
    return lead;
  }

  async list(query: MarketingContactLeadListQuery): Promise<MarketingContactLeadRecord[]> {
    return [...this.leads.values()]
      .filter((lead) => (!query.identity || lead.identity === query.identity) && (!query.status || lead.status === query.status))
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }

  async getById(leadId: string): Promise<MarketingContactLeadRecord | null> {
    return this.leads.get(leadId) ?? null;
  }

  async update(
    lead: MarketingContactLeadRecord,
    followRecord?: MarketingContactLeadFollowRecord,
  ): Promise<MarketingContactLeadRecord> {
    const nextLead = followRecord
      ? {
          ...lead,
          followRecords: [followRecord, ...lead.followRecords],
        }
      : lead;
    this.leads.set(nextLead.leadId, nextLead);
    return nextLead;
  }
}
