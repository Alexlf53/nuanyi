import type {
  MarketingContactLeadFollowRecord,
  MarketingContactLeadListQuery,
  MarketingContactLeadListResult,
  MarketingContactLeadRecord,
  MarketingContactLeadRepositoryPort,
} from './marketing-contact-lead.contracts';

export class MarketingContactLeadRepository implements MarketingContactLeadRepositoryPort {
  private readonly leads = new Map<string, MarketingContactLeadRecord>();

  async create(
    lead: MarketingContactLeadRecord,
  ): Promise<MarketingContactLeadRecord> {
    this.leads.set(lead.leadId, lead);
    return lead;
  }

  async list(
    query: MarketingContactLeadListQuery,
  ): Promise<MarketingContactLeadListResult> {
    const baseItems = [...this.leads.values()].filter((lead) =>
      matchesLead(lead, { ...query, status: undefined }),
    );
    const items = baseItems
      .filter((lead) => matchesLead(lead, query))
      .sort(compareLeads)
      .slice((query.page - 1) * query.pageSize, query.page * query.pageSize);

    return {
      items,
      totalItems: baseItems.filter((lead) => matchesLead(lead, query)).length,
      statusCounts: countStatuses(baseItems),
    };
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

function matchesLead(
  lead: MarketingContactLeadRecord,
  query: MarketingContactLeadListQuery,
): boolean {
  if (query.identity && lead.identity !== query.identity) return false;
  if (query.status && lead.status !== query.status) return false;
  if (query.createdAtFrom && lead.createdAt < query.createdAtFrom) return false;
  if (query.createdAtTo && lead.createdAt > query.createdAtTo) return false;
  if (!query.keyword) return true;
  const keyword = query.keyword.toLocaleLowerCase();
  return [
    lead.phone,
    lead.companyName,
    lead.contactName,
    lead.position,
    lead.jobseekerName,
    lead.selfJobSeeking,
  ]
    .filter((value): value is string => Boolean(value))
    .some((value) => value.toLocaleLowerCase().includes(keyword));
}

function compareLeads(
  left: MarketingContactLeadRecord,
  right: MarketingContactLeadRecord,
): number {
  return (
    right.createdAt.localeCompare(left.createdAt) ||
    right.leadId.localeCompare(left.leadId)
  );
}

function countStatuses(
  items: MarketingContactLeadRecord[],
): MarketingContactLeadListResult['statusCounts'] {
  return {
    pending_assignment: items.filter(
      (item) => item.status === 'pending_assignment',
    ).length,
    pending_follow: items.filter((item) => item.status === 'pending_follow')
      .length,
    following: items.filter((item) => item.status === 'following').length,
    completed: items.filter((item) => item.status === 'completed').length,
  };
}
